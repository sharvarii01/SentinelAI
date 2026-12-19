import { prisma } from '../db';
import { IncidentStatus, IncidentSeverity, AlertStatus } from '@prisma/client';
import { socketEvents } from '../sockets/socket.manager';

export class IncidentService {
  async getAllIncidents(params?: {
    status?: string;
    severity?: string;
    category?: string;
    cameraId?: string;
  }) {
    const where: any = {};
    if (params?.status && params.status !== 'ALL') {
      where.status = params.status.toUpperCase() as IncidentStatus;
    }
    if (params?.severity && params.severity !== 'ALL') {
      where.severity = params.severity.toUpperCase() as IncidentSeverity;
    }
    if (params?.category && params.category !== 'ALL') {
      where.category = params.category;
    }
    if (params?.cameraId && params.cameraId !== 'ALL') {
      where.cameraId = params.cameraId;
    }

    const incidents = await prisma.incident.findMany({
      where,
      include: {
        camera: true,
        alert: true,
        timelineEvents: {
          orderBy: { createdAt: 'asc' },
        },
      },
      orderBy: { detectionTime: 'desc' },
    });

    return incidents.map((inc) => ({
      id: inc.id,
      incidentCode: inc.incidentCode,
      eventTitle: inc.eventTitle,
      category: inc.category,
      severity: inc.severity.charAt(0).toUpperCase() + inc.severity.slice(1).toLowerCase(),
      status: inc.status.charAt(0).toUpperCase() + inc.status.slice(1).toLowerCase(),
      detectionTime: inc.detectionTime.toLocaleTimeString('en-US', { hour12: false }),
      timestamp: inc.detectionTime.toISOString(),
      duration: inc.duration,
      confidence: inc.confidence,
      detectionType: inc.detectionType,
      detectionSource: inc.detectionSource,
      cameraId: inc.cameraId,
      cameraName: inc.camera?.name || inc.cameraId || 'Platform 1',
      cameraLocation: inc.camera?.location || 'Platform 1 North',
      zone: inc.camera?.zone || 'Platform',
      assignedOfficer: inc.assignedOfficer || 'Unassigned',
      officerStatus: inc.officerStatus || 'Available',
      dispatchTime: inc.dispatchTime,
      arrivalTime: inc.arrivalTime,
      responseDuration: inc.responseDuration,
      resolutionStatus: inc.resolutionStatus,
      actionTaken: inc.actionTaken,
      resolutionNote: inc.resolutionNote,
      resolvedBy: inc.resolvedBy,
      resolutionTime: inc.resolutionTime,
      timelineEvents: inc.timelineEvents.map((t) => ({
        id: t.id,
        time: t.time,
        description: t.description,
        actor: t.actor || 'SentinelAI Neural Core',
        type: t.type || 'detection',
      })),
    }));
  }

  async getIncidentById(id: string) {
    const inc = await prisma.incident.findFirst({
      where: {
        OR: [{ id }, { incidentCode: id }],
      },
      include: {
        camera: true,
        alert: true,
        timelineEvents: {
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    if (!inc) return null;

    return {
      id: inc.id,
      incidentCode: inc.incidentCode,
      eventTitle: inc.eventTitle,
      category: inc.category,
      severity: inc.severity.charAt(0).toUpperCase() + inc.severity.slice(1).toLowerCase(),
      status: inc.status.charAt(0).toUpperCase() + inc.status.slice(1).toLowerCase(),
      detectionTime: inc.detectionTime.toLocaleTimeString('en-US', { hour12: false }),
      timestamp: inc.detectionTime.toISOString(),
      duration: inc.duration,
      confidence: inc.confidence,
      detectionType: inc.detectionType,
      detectionSource: inc.detectionSource,
      cameraId: inc.cameraId,
      cameraName: inc.camera?.name || inc.cameraId || 'Platform 1',
      cameraLocation: inc.camera?.location || 'Platform 1 North',
      zone: inc.camera?.zone || 'Platform',
      assignedOfficer: inc.assignedOfficer || 'Unassigned',
      officerStatus: inc.officerStatus || 'Available',
      dispatchTime: inc.dispatchTime,
      arrivalTime: inc.arrivalTime,
      responseDuration: inc.responseDuration,
      resolutionStatus: inc.resolutionStatus,
      actionTaken: inc.actionTaken,
      resolutionNote: inc.resolutionNote,
      resolvedBy: inc.resolvedBy,
      resolutionTime: inc.resolutionTime,
      timelineEvents: inc.timelineEvents.map((t) => ({
        id: t.id,
        time: t.time,
        description: t.description,
        actor: t.actor || 'SentinelAI Neural Core',
        type: t.type || 'detection',
      })),
    };
  }

  async resolveIncident(
    id: string,
    payload: {
      actionTaken: string;
      resolutionNote: string;
      resolvedBy?: string;
      resolutionStatus?: string;
    }
  ) {
    const now = new Date();
    const timeStr = now.toLocaleTimeString('en-US', { hour12: false });

    const existing = await prisma.incident.findFirst({
      where: {
        OR: [{ id }, { incidentCode: id }],
      },
    });

    if (!existing) {
      throw new Error(`Incident ${id} not found`);
    }

    const updated = await prisma.incident.update({
      where: { id: existing.id },
      data: {
        status: IncidentStatus.RESOLVED,
        resolutionStatus: payload.resolutionStatus || 'Resolved',
        actionTaken: payload.actionTaken,
        resolutionNote: payload.resolutionNote,
        resolvedBy: payload.resolvedBy || 'Senior Operator (admin123)',
        resolutionTime: timeStr,
        officerStatus: 'Available',
      },
      include: { camera: true, alert: true, timelineEvents: true },
    });

    // Update alert status
    await prisma.alert.updateMany({
      where: { incidentId: existing.id },
      data: { status: AlertStatus.RESOLVED },
    });

    // Add Timeline Event
    const event = await prisma.timelineEvent.create({
      data: {
        time: timeStr,
        description: `Incident marked ${payload.resolutionStatus || 'Resolved'}. Action: ${payload.actionTaken}. Note: ${payload.resolutionNote}`,
        actor: payload.resolvedBy || 'Senior Operator Vikramaditya',
        type: 'resolution',
        incidentId: existing.id,
        cameraId: existing.cameraId,
      },
    });

    socketEvents.emitIncidentResolved(updated);
    socketEvents.emitTimelineUpdated(event);

    return updated;
  }
}

export const incidentService = new IncidentService();
