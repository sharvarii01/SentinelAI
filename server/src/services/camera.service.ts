import fs from 'fs';
import path from 'path';
import { prisma } from '../db';
import { CameraStatus, ConnectionStatus } from '@prisma/client';
import { socketEvents } from '../sockets/socket.manager';

/** Maps a Prisma CameraStatus enum to its display string */
function mapStatus(status: CameraStatus): string {
  switch (status) {
    case CameraStatus.ONLINE:      return 'Online';
    case CameraStatus.OFFLINE:     return 'Offline';
    case CameraStatus.DEGRADED:    return 'Degraded';
    case CameraStatus.MAINTENANCE: return 'Maintenance';
    case CameraStatus.PROCESSING:  return 'Processing';
    case CameraStatus.STOPPED:     return 'Stopped';
    default:                       return 'Offline';
  }
}

export class CameraService {
  private static instance: CameraService;
  private mockFolder: string;

  // Actual video files present in mock_cameras directory
  private readonly VIDEO_FILES = [
    'Platform1.mp4',
    'Crowd Surge Test.mp4',
    'People Counting + Tracking Test.mp4',
    'Baggage  Abandoned Object Test.mp4',
  ];

  private constructor() {
    // Resolve mock_cameras directory (server/mock_cameras takes priority)
    const candidates = [
      path.resolve(__dirname, '../../mock_cameras'),
      path.resolve(process.cwd(), 'mock_cameras'),
      path.resolve(process.cwd(), '../mock_cameras'),
      'd:/Website/SentinalAI/server/mock_cameras',
    ];
    this.mockFolder = candidates.find(p => fs.existsSync(p)) || candidates[0];
  }

  public static getInstance(): CameraService {
    if (!CameraService.instance) {
      CameraService.instance = new CameraService();
    }
    return CameraService.instance;
  }

  public async getAllCameras() {
    const cameras = await prisma.camera.findMany({
      include: {
        health: true,
        station: true,
      },
      orderBy: { id: 'asc' },
    });

    return cameras.map((cam) => ({
      id: cam.id,
      code: cam.code,
      name: cam.name,
      location: cam.location,
      zone: cam.zone,
      status: mapStatus(cam.status),       // ✅ FIXED: PROCESSING and STOPPED now mapped correctly
      resolution: cam.resolution,
      fps: cam.fps,
      latency: cam.latency,
      streamUrl: cam.streamUrl,
      streamProtocol: cam.streamProtocol,
      bitrate: cam.bitrate,
      isRecording: cam.isRecording,
      aiModel: cam.aiModel,
      video: cam.videoFile || 'Platform1.mp4',
      videoFile: cam.videoFile || 'Platform1.mp4',
      peopleCount: cam.peopleCount,
      objectCount: (cam.backpackCount ?? 0) + (cam.handbagCount ?? 0) + (cam.suitcaseCount ?? 0),
      backpackCount: cam.backpackCount,
      handbagCount: cam.handbagCount,
      suitcaseCount: cam.suitcaseCount,
      baggageCount: cam.baggageCount,
      activeAlertsCount: cam.activeAlertsCount,
      processingStartedAt: cam.processingStartedAt,
      lastTelemetryAt: cam.lastTelemetryAt,
      healthPercentage: cam.health?.healthPercentage ?? null,
      storageStatus: cam.health?.storageStatus ?? null,
      maintenanceStatus: cam.health?.maintenanceStatus ?? null,
    }));
  }

  public async getCameraById(id: string) {
    const cam = await prisma.camera.findFirst({
      where: {
        OR: [
          { id },
          { code: id },
          { id: id.toUpperCase() },
          { code: id.toUpperCase() },
        ],
      },
      include: {
        health: true,
        station: true,
        incidents: {
          take: 5,
          orderBy: { detectionTime: 'desc' },
        },
        alerts: {
          take: 5,
          orderBy: { timestamp: 'desc' },
        },
      },
    });

    if (!cam) return null;

    return {
      id: cam.id,
      code: cam.code,
      name: cam.name,
      location: cam.location,
      zone: cam.zone,
      status: mapStatus(cam.status),     // ✅ FIXED: all statuses correctly mapped
      resolution: cam.resolution,
      fps: cam.fps,
      latency: cam.latency,
      streamUrl: cam.streamUrl,
      streamProtocol: cam.streamProtocol,
      bitrate: cam.bitrate,
      isRecording: cam.isRecording,
      aiModel: cam.aiModel,
      video: cam.videoFile || 'Platform1.mp4',
      videoFile: cam.videoFile || 'Platform1.mp4',
      peopleCount: cam.peopleCount,
      objectCount: (cam.backpackCount ?? 0) + (cam.handbagCount ?? 0) + (cam.suitcaseCount ?? 0),
      backpackCount: cam.backpackCount,
      handbagCount: cam.handbagCount,
      suitcaseCount: cam.suitcaseCount,
      baggageCount: cam.baggageCount,
      activeAlertsCount: cam.activeAlertsCount,
      processingStartedAt: cam.processingStartedAt,
      lastTelemetryAt: cam.lastTelemetryAt,
      health: cam.health,
      incidents: cam.incidents,
      alerts: cam.alerts,
    };
  }

  public async getCameraHealth(id: string) {
    const cam = await this.getCameraById(id);
    if (!cam) return null;
    return cam.health;
  }

  public async createCamera(data: {
    id: string;
    name: string;
    location: string;
    zone: string;
    status?: 'Online' | 'Offline' | 'Degraded';
    resolution?: string;
    fps?: number;
    videoFile?: string;
  }) {
    const camera = await prisma.camera.create({
      data: {
        id: data.id,
        code: data.id,
        name: data.name,
        location: data.location,
        zone: data.zone,
        status: data.status === 'Offline' ? CameraStatus.OFFLINE : CameraStatus.ONLINE,
        resolution: data.resolution || '1080p @ 30 FPS',
        fps: data.fps || 30,
        streamUrl: `/api/cameras/${data.id.toLowerCase()}/stream`,
        videoFile: data.videoFile || 'Platform1.mp4',
      },
    });

    await prisma.cameraHealth.create({
      data: {
        cameraId: camera.id,
        healthPercentage: 99.0,
        fps: camera.fps,
        latencyMs: 16,
        connectionStatus: ConnectionStatus.STABLE,
        bitrate: '4.2 Mbps',
      },
    });

    socketEvents.emitCameraStatus(camera.id, 'Online', { camera });
    return camera;
  }

  public async updateCamera(
    id: string,
    data: {
      name?: string;
      location?: string;
      zone?: string;
      status?: 'Online' | 'Offline' | 'Degraded';
      resolution?: string;
      fps?: number;
      videoFile?: string;
    }
  ) {
    const updated = await prisma.camera.update({
      where: { id },
      data: {
        ...(data.name && { name: data.name }),
        ...(data.location && { location: data.location }),
        ...(data.zone && { zone: data.zone }),
        ...(data.status && {
          status: data.status === 'Offline' ? CameraStatus.OFFLINE : CameraStatus.ONLINE,
        }),
        ...(data.resolution && { resolution: data.resolution }),
        ...(data.fps && { fps: data.fps }),
        ...(data.videoFile && { videoFile: data.videoFile }),
      },
      include: { health: true },
    });

    socketEvents.emitCameraStatus(updated.id, data.status || 'Online', { camera: updated });
    return updated;
  }

  public async deleteCamera(id: string) {
    const deleted = await prisma.camera.delete({
      where: { id },
    });
    socketEvents.emitCameraStatus(id, 'Offline', { deleted: true });
    return deleted;
  }

  /**
   * Resolve the actual filesystem path for a camera's video file.
   * Priority: camera.videoFile from DB → fallback to Platform1.mp4
   */
  public async getVideoFilePath(camId: string, customFile?: string): Promise<string | null> {
    const candidateNames: string[] = [];

    if (customFile) {
      candidateNames.push(customFile);
    }

    const cam = await prisma.camera.findFirst({
      where: {
        OR: [
          { id: camId },
          { code: camId },
          { id: camId.toUpperCase() },
          { code: camId.toUpperCase() },
        ],
      },
    });

    if (cam?.videoFile) {
      candidateNames.push(cam.videoFile);
    }

    candidateNames.push('Platform1.mp4');

    const searchDirs = [
      this.mockFolder,
      path.resolve(process.cwd(), 'mock_cameras'),
      path.resolve(process.cwd(), '../mock_cameras'),
      path.resolve(__dirname, '../../mock_cameras'),
      'd:/Website/SentinalAI/server/mock_cameras',
    ];

    for (const name of candidateNames) {
      for (const dir of searchDirs) {
        const fullPath = path.resolve(dir, name);
        if (fs.existsSync(fullPath)) {
          return fullPath;
        }
      }
    }

    return null;
  }

  public async startCamera(id: string) {
    const cam = await prisma.camera.findUnique({ where: { id } });
    if (!cam) throw new Error('Camera not found');

    const videoFile = cam.videoFile || 'Platform1.mp4';
    const aiServiceUrl = process.env.AI_SERVICE_URL || 'http://localhost:8000';

    try {
      const response = await fetch(`${aiServiceUrl}/api/v1/pipeline/process-video`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          video_filename: videoFile,
          camera_id: cam.id,
          max_frames: 0  // 0 = loop indefinitely
        })
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`AI Service returned ${response.status}: ${errText}`);
      }

      // Mark as PROCESSING only after AI service confirms it started
      const updated = await prisma.camera.update({
        where: { id },
        data: {
          status: CameraStatus.PROCESSING,
          processingStartedAt: new Date()
        }
      });
      socketEvents.emitCameraStatus(id, 'PROCESSING', { camera: updated });
      return updated;
    } catch (err) {
      // If AI service fails, mark camera as ERROR/OFFLINE — do NOT pretend it's working
      await prisma.camera.update({
        where: { id },
        data: { status: CameraStatus.OFFLINE }
      }).catch(() => {});
      socketEvents.emitCameraStatus(id, 'OFFLINE', { error: String(err) });
      console.error(`[CameraService] Failed to start camera ${id}:`, err);
      throw err;
    }
  }

  public async stopCamera(id: string) {
    const cam = await prisma.camera.findUnique({ where: { id } });
    if (!cam) throw new Error('Camera not found');

    const aiServiceUrl = process.env.AI_SERVICE_URL || 'http://localhost:8000';
    try {
      await fetch(`${aiServiceUrl}/api/v1/pipeline/stop-video`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ camera_id: cam.id })
      });
      // Stop signal sent — update DB regardless of AI response
    } catch (err) {
      console.warn(`[CameraService] AI stop signal failed for ${id}:`, err);
    }

    const updated = await prisma.camera.update({
      where: { id },
      data: { status: CameraStatus.STOPPED }
    });
    socketEvents.emitCameraStatus(id, 'STOPPED', { camera: updated });
    return updated;
  }
}

export const cameraService = CameraService.getInstance();
