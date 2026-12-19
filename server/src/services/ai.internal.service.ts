import { prisma } from '../db';
import { IncidentSeverity, IncidentStatus, AlertStatus } from '@prisma/client';
import { socketEvents } from '../sockets/socket.manager';

export interface AIEventPayload {
  cameraId: string;
  eventType: string;
  severity: 'Critical' | 'High' | 'Medium' | 'Low';
  confidence: number;
  description: string;
  bbox?: number[];
  trackId?: number;
  headcount?: number;
  imageSnapshot?: string;
}

export interface AITelemetryPayload {
  cameraId: string;
  peopleCount: number;
  objectCount?: number;
  backpackCount?: number;
  handbagCount?: number;
  suitcaseCount?: number;
  fps: number;
  processingLatency?: number;
  frameWidth?: number;
  frameHeight?: number;
  detections?: Array<{
    trackId?: number;
    class: string;
    confidence: number;
    bbox: number[];
    center?: number[];
  }>;
}

// ─── Module-level in-memory caches ───────────────────────────────────────────
// Cache stable camera-id resolution: logical ID/code → DB camera.id
// Populated on first telemetry hit per camera; never stale (ID never changes).
const cameraIdCache = new Map<string, string>();

// Persistence throttle: only write camera.update when count changes or >30s elapsed
const lastPeopleCount = new Map<string, number>();
const lastPersistTime = new Map<string, number>();
const PERSIST_HEARTBEAT_MS = 30_000; // 30 seconds


export class AIInternalService {
  async processTelemetry(payload: AITelemetryPayload) {
    const {
      cameraId,
      peopleCount,
      objectCount = 0,
      backpackCount = 0,
      handbagCount = 0,
      suitcaseCount = 0,
      fps,
      processingLatency = 0,
      frameWidth = 1920,
      frameHeight = 1080,
      detections = [],
    } = payload;

    const baggageCount = backpackCount + handbagCount + suitcaseCount;

    try {
      // ── 1. Resolve camera DB id (cached after first hit — zero DB reads on repeat) ──
      let resolvedCameraId = cameraIdCache.get(cameraId);

      if (!resolvedCameraId) {
        const camera = await prisma.camera.findFirst({
          where: { OR: [{ id: cameraId }, { code: cameraId }] },
          select: { id: true },
        });
        if (!camera) return; // unknown camera — skip silently
        resolvedCameraId = camera.id;
        cameraIdCache.set(cameraId, resolvedCameraId);
      }

      // ── 2. Emit Socket.IO IMMEDIATELY — unconditional, full 0.15 s frequency ──
      // Bounding boxes, people count, FPS, detections all reach Live Monitoring
      // regardless of whether we persist to DB below.
      socketEvents.emitCameraTelemetry(resolvedCameraId, {
        cameraId: resolvedCameraId,
        peopleCount,
        objectCount: baggageCount,
        fps: Math.round(fps),
        processingLatency,
        frameWidth,
        frameHeight,
        detections,
        timestamp: new Date().toISOString(),
      });

      socketEvents.emitCrowdUpdated({
        cameraId: resolvedCameraId,
        peopleCount,
        baggageCount,
        timestamp: new Date().toISOString(),
      });

      socketEvents.emitSystemHealth({
        type: 'telemetry_update',
        camera: resolvedCameraId,
        peopleCount,
        backpackCount,
        handbagCount,
        suitcaseCount,
        baggageCount,
        fps,
      });

      // ── 3. Persistence gate: only write DB when meaningful change or heartbeat ──
      const now = Date.now();
      const prevCount = lastPeopleCount.get(resolvedCameraId);
      const prevTime  = lastPersistTime.get(resolvedCameraId) ?? 0;
      const countChanged = prevCount !== peopleCount;
      const heartbeatDue = (now - prevTime) >= PERSIST_HEARTBEAT_MS;

      if (!countChanged && !heartbeatDue) {
        // Skip DB writes — Socket.IO already delivered realtime update above
        return;
      }

      // Update persistence tracking
      lastPeopleCount.set(resolvedCameraId, peopleCount);
      lastPersistTime.set(resolvedCameraId, now);

      // ── 4. Persist camera telemetry to DB ──────────────────────────────────────
      await prisma.camera.update({
        where: { id: resolvedCameraId },
        data: {
          peopleCount,
          backpackCount,
          handbagCount,
          suitcaseCount,
          baggageCount,
          lastTelemetryAt: new Date(),
          fps: Math.round(fps),
        },
      });

      // ── 5. CrowdMetric insert — existing 60-second throttle unchanged ──────────
      const recentMetric = await prisma.crowdMetric.findFirst({
        where: {
          timestamp: { gte: new Date(Date.now() - 60 * 1000) },
        },
        orderBy: { timestamp: 'desc' },
        select: { id: true },
      });

      if (!recentMetric) {
        const timeLabel = new Date().toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        });

        await prisma.crowdMetric.create({
          data: {
            timeLabel,
            peopleCount,
            totalPeople: peopleCount,
            backpackCount,
            handbagCount,
            suitcaseCount,
            avgDensity: Math.min(100, (peopleCount / 120) * 100),
          },
        });
      }
    } catch (err) {
      console.error('[AIInternalService] Error processing telemetry:', err);
    }
  }


  async processAIEvent(payload: AIEventPayload) {
    const { cameraId, eventType, severity, confidence, description, headcount } = payload;

    const camera = await prisma.camera.findFirst({
      where: {
        OR: [{ id: cameraId }, { code: cameraId }],
      },
    });

    const camId = camera?.id || cameraId;
    const now = new Date();

    // Deduplication: no duplicate events within 30 seconds for same camera+type
    const recentIncident = await prisma.incident.findFirst({
      where: {
        cameraId: camId,
        category: eventType,
        status: IncidentStatus.ACTIVE,
        detectionTime: {
          gte: new Date(now.getTime() - 30 * 1000),
        },
      },
    });

    if (recentIncident) {
      console.log(`[AIInternalService] Deduplicating event ${eventType} on ${camId}`);
      return { success: true, duplicated: true };
    }

    const timeStr = now.toLocaleTimeString('en-US', { hour12: false });
    // Use timestamp-based unique codes — no Math.random()
    const ts = Date.now();
    const incCode = `INC-${ts.toString().slice(-8)}`;
    const altCode = `ALT-${ts.toString().slice(-7)}`;

    const prismaSeverity =
      severity.toUpperCase() === 'CRITICAL'
        ? IncidentSeverity.CRITICAL
        : severity.toUpperCase() === 'HIGH'
        ? IncidentSeverity.HIGH
        : severity.toUpperCase() === 'LOW'
        ? IncidentSeverity.LOW
        : IncidentSeverity.MEDIUM;

    // Create Incident
    const incident = await prisma.incident.create({
      data: {
        incidentCode: incCode,
        eventTitle: `${eventType} Detected`,
        category: eventType,
        severity: prismaSeverity,
        status: IncidentStatus.ACTIVE,
        duration: '00m 00s',
        confidence: confidence || 94.5,
        detectionType: `Automated AI Vision Pipeline (${eventType})`,
        cameraId: camId,
        detectionSource: 'SentinelAI Edge YOLOv8 + ByteTrack',
        assignedOfficer: 'QRT Dispatch Pending',
        officerStatus: 'En Route',
      },
      include: { camera: true },
    });

    // Create Alert
    const alert = await prisma.alert.create({
      data: {
        alertCode: altCode,
        eventTitle: `${eventType} Vector`,
        category: eventType,
        severity: prismaSeverity,
        status: AlertStatus.ACTIVE,
        confidence: confidence || 94.5,
        message: description || `${eventType} detected on ${camId}`,
        cameraId: camId,
        incidentId: incident.id,
        assignedOfficer: 'QRT Dispatch Pending',
      },
      include: { camera: true },
    });

    // Create Timeline Event
    const timelineEvent = await prisma.timelineEvent.create({
      data: {
        time: timeStr,
        description: `Neural Event Engine: ${eventType} detected with ${confidence || 94.5}% confidence. ${description}`,
        actor: 'SentinelAI Neural Core',
        type: 'detection',
        incidentId: incident.id,
        cameraId: camId,
      },
    });

    // Update camera alert count (recalculated accurately from DB)
    if (camera) {
      const activeCount = await prisma.alert.count({
        where: { cameraId: camId, status: AlertStatus.ACTIVE },
      });
      await prisma.camera.update({
        where: { id: camera.id },
        data: {
          activeAlertsCount: activeCount,
        },
      });
    }

    // Trigger Groq AI enrichment asynchronously (non-blocking)
    (async () => {
      try {
        const aiServiceUrl = process.env.AI_SERVICE_URL || 'http://127.0.0.1:8000';
        const response = await fetch(`${aiServiceUrl}/api/v1/ai/generate-summary`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            eventTitle: incident.eventTitle,
            cameraId: incident.cameraId,
            cameraLocation: camera?.location || 'Unknown Sector',
            category: incident.category,
            confidence: incident.confidence,
            description: description,
          }),
        });

        if (response.ok) {
          const groqData = (await response.json()) as any;
          const updated = await prisma.incident.update({
            where: { id: incident.id },
            data: {
              groqStatus: 'COMPLETED',
              threatAssessment: groqData.threatAssessment,
              operatorGuidance: groqData.tacticalNote,
              recommendedAction: Array.isArray(groqData.recommendedActions)
                ? groqData.recommendedActions.join('|')
                : groqData.recommendedActions,
            },
            include: { camera: true },
          });
          socketEvents.emitIncidentUpdated(updated);
        } else {
          // Groq unavailable — keep real detection, mark enrichment unavailable
          await prisma.incident.update({
            where: { id: incident.id },
            data: {
              groqStatus: 'UNAVAILABLE',
              threatAssessment: 'AI enrichment unavailable.',
            },
          });
        }
      } catch (err) {
        console.error('[AIInternalService] Groq enrichment failed:', err);
        await prisma.incident.update({
          where: { id: incident.id },
          data: {
            groqStatus: 'UNAVAILABLE',
            threatAssessment: 'AI enrichment unavailable.',
          },
        }).catch(() => {});
      }
    })();

    // Broadcast via Socket.IO
    socketEvents.emitAlertNew({
      id: alert.alertCode,
      alertCode: alert.alertCode,
      camera: camId,
      type: alert.category,
      category: alert.category,
      location: camera?.location || 'Station Sector',
      time: timeStr,
      timestamp: now.toISOString(),
      severity: severity,
      status: 'Active',
      confidence: alert.confidence,
      assignedOfficer: alert.assignedOfficer,
      message: alert.message,
    });

    socketEvents.emitIncidentNew({
      id: incident.id,
      incidentCode: incident.incidentCode,
      eventTitle: incident.eventTitle,
      category: incident.category,
      severity: severity,
      status: 'Active',
      detectionTime: timeStr,
      confidence: incident.confidence,
      cameraId: camId,
      cameraName: camera?.name || camId,
      assignedOfficer: incident.assignedOfficer,
    });

    // Emit both timeline:new and timeline:updated for full client coverage
    socketEvents.emitTimelineNew({
      id: timelineEvent.id,
      time: timelineEvent.time,
      description: timelineEvent.description,
      actor: timelineEvent.actor,
      type: timelineEvent.type,
      camera: camId,
    });

    socketEvents.emitTimelineUpdated({
      id: timelineEvent.id,
      time: timelineEvent.time,
      description: timelineEvent.description,
      actor: timelineEvent.actor,
      type: timelineEvent.type,
      camera: camId,
    });

    return {
      success: true,
      incident,
      alert,
      timelineEvent,
    };
  }

  /**
   * Handle camera status notifications from AI service
   * (PROCESSING confirmed / ERROR / STOPPED)
   */
  async handleCameraStatus(cameraId: string, status: string, error?: string) {
    try {
      const camera = await prisma.camera.findFirst({
        where: { OR: [{ id: cameraId }, { code: cameraId }] },
      });
      if (!camera) return;

      let dbStatus: any = camera.status;
      if (status === 'PROCESSING') dbStatus = 'PROCESSING';
      else if (status === 'STOPPED') dbStatus = 'STOPPED';
      else if (status === 'ERROR') dbStatus = 'OFFLINE';

      await prisma.camera.update({
        where: { id: camera.id },
        data: { status: dbStatus },
      });

      socketEvents.emitCameraStatus(camera.id, status, { error });
    } catch (err) {
      console.error('[AIInternalService] handleCameraStatus error:', err);
    }
  }
}

export const aiInternalService = new AIInternalService();
