import type { CameraAlert, CameraFeed } from '../types/dashboard.types';
import { apiService } from './api';

/** Map backend status string to display string */
function mapCameraStatus(status: string): string {
  switch (status?.toUpperCase()) {
    case 'ONLINE':      return 'Online';
    case 'OFFLINE':     return 'Offline';
    case 'DEGRADED':    return 'Degraded';
    case 'MAINTENANCE': return 'Maintenance';
    case 'PROCESSING':  return 'Processing';
    case 'STOPPED':     return 'Stopped';
    default:            return status || 'Offline';
  }
}

function mapCamera(c: any): CameraFeed {
  return {
    id: c.id,
    code: c.code || c.id,
    name: c.name,
    location: c.location,
    zone: c.zone,
    status: mapCameraStatus(c.status),          // ✅ All statuses correctly mapped
    streamUrl: c.streamUrl || `/api/cameras/${c.id.toLowerCase()}/stream`,
    lastUpdated: c.updatedAt || new Date().toISOString(),
    resolution: c.resolution || '1080p @ 30 FPS',
    fps: typeof c.fps === 'number' ? c.fps : 30,
    crowdCount: c.peopleCount ?? 0,
    peopleCount: c.peopleCount ?? 0,
    objectCount: c.objectCount ?? 0,
    backpackCount: c.backpackCount ?? 0,
    handbagCount: c.handbagCount ?? 0,
    suitcaseCount: c.suitcaseCount ?? 0,
    aiModel: c.aiModel || 'YOLOv8 + ByteTrack',
    recording: c.isRecording ?? false,
    video: c.videoFile || c.video || 'Platform1.mp4',
    videoFile: c.videoFile || c.video || 'Platform1.mp4',
    processingStartedAt: c.processingStartedAt ?? null,
    lastTelemetryAt: c.lastTelemetryAt ?? null,
    detections: [],   // will be populated by camera:telemetry socket event
    healthPercentage: c.healthPercentage ?? null,
    storageStatus: (c.storageStatus ?? null) as any,
    maintenanceStatus: (c.maintenanceStatus ?? null) as any,
    analytics: {
      dailyDetections: c.health?.dailyDetections ?? 0,
      threatIncidentsCount: c.health?.threatIncidentsCount ?? 0,
      uptimePercentage: c.health?.uptimePercentage ?? null,
      avgCrowdDensity: c.health?.avgCrowdDensity ?? null,
    },
  };
}

class CameraService {
  async getCameras(): Promise<CameraFeed[]> {
    try {
      const data = await apiService.getCameras();
      if (Array.isArray(data)) {
        return data.map(mapCamera);
      }
    } catch (err) {
      console.warn('[CameraService] Failed fetching cameras:', err);
    }
    return [];
  }

  async getCamera(id: string): Promise<CameraFeed> {
    const c = await apiService.getCameraById(id);
    return mapCamera(c);
  }

  async startCamera(id: string): Promise<any> {
    return apiService.startCamera(id);
  }

  async stopCamera(id: string): Promise<any> {
    return apiService.stopCamera(id);
  }

  async createCamera(data: {
    id: string;
    name: string;
    location: string;
    zone: string;
    status: string;
    resolution?: string;
    fps?: number;
    videoFile?: string;
  }) {
    return apiService.createCamera({
      id: data.id,
      code: data.id,
      name: data.name,
      location: data.location,
      zone: data.zone,
      status: data.status === 'Online' ? 'ONLINE' : 'OFFLINE',
      resolution: data.resolution || '1080p @ 30 FPS',
      fps: data.fps || 30,
      videoFile: data.videoFile || 'Platform1.mp4',
    });
  }

  async updateCamera(id: string, data: any) {
    return apiService.updateCamera(id, {
      ...data,
      status: data.status === 'Online' ? 'ONLINE' : data.status === 'Offline' ? 'OFFLINE' : data.status,
    });
  }

  async deleteCamera(id: string) {
    return apiService.deleteCamera(id);
  }

  async getAlerts(): Promise<CameraAlert[]> {
    try {
      const alerts = await apiService.getAlerts();
      if (Array.isArray(alerts)) {
        return alerts.map((a: any) => ({
          id: a.id,
          type: a.category === 'Offline' ? 'Camera Offline' : 'Camera Restored',
          cameraId: a.cameraId || a.camera?.id || 'CAM-01',
          cameraName: a.camera?.name || 'CAM-01',
          severity: (
            a.severity === 'CRITICAL' ? 'Critical' :
            a.severity === 'HIGH' ? 'High' :
            a.severity === 'MEDIUM' ? 'Medium' : 'Low'
          ) as any,
          timestamp: a.timestamp || a.createdAt || new Date().toISOString(),
          message: a.message || a.eventTitle || 'Security alert',
          status: (a.status === 'ACTIVE' ? 'Active' : 'Resolved') as any,
        }));
      }
    } catch (err) {
      console.warn('[CameraService] Failed fetching alerts:', err);
    }
    return [];
  }
}

export const cameraService = new CameraService();
