import { apiService } from './api';
import type {
  DashboardSummary,
  RailwayStatus,
  KPIMetric,
  LiveCamera,
  CrowdAnalyticsPoint,
  AlertDistributionItem,
  RecentAlert,
  TimelineIncident,
  CameraHealth,
  SystemPerformance,
  AlertStatus,
} from '../types/dashboard.types';

export class DashboardService {
  async getDashboardSummary(): Promise<DashboardSummary> {
    try {
      const [s, t] = await Promise.all([
        apiService.getDashboardSummary(),
        apiService.getSystemTelemetry()
      ]);

      // The server returns: { station, kpi, passengerVolume, recentAlerts, cameras, systemPerformance }
      // Map to client's DashboardSummary shape

      const stationData = s.station || s.railwayStatus || {};
      const railwayStatus: RailwayStatus = {
        stationName: stationData.name || stationData.stationName || 'New Delhi Central (NDLS)',
        stationCode: stationData.code || stationData.stationCode || 'NDLS',
        division: stationData.division || 'Delhi Division · Northern Railway',
        zone: stationData.zone || 'Northern Railway (NR)',
        socStatus: (stationData.socStatus || 'NORMAL') as any,
        currentShift: stationData.currentShift || 'Shift 02 · 14:00–22:00',
        shiftCommander: stationData.shiftCommander || 'Inspector R. K. Sharma (RPF)',
        activeOfficers: stationData.activeOfficers || 18,
        securityLevel: stationData.securityLevel || 'ALPHA-II SECURE',
        weather: stationData.weather || '32°C · Clear Sky · 64% Humidity',
        lastSystemSync: new Date().toISOString(),
        totalCameras: (s.cameras || s.liveCameras || []).length || 30,
        onlineCameras: (s.cameras || s.liveCameras || []).filter((c: any) => c.status === 'ONLINE' || c.status === 'Online').length || 28,
        activeAlerts: (s.recentAlerts || []).filter((a: any) => a.status === 'Active' || a.status === 'ACTIVE').length,
      };

      // Map KPI cards
      const kpiCards: KPIMetric[] = (s.kpi || s.kpiCards || []).map((k: any) => ({
        id: k.id,
        title: k.title || k.label,
        value: k.value,
        formattedValue: k.formattedValue,
        change: k.change ?? 0,
        trend: (k.trend || 'neutral') as 'up' | 'down' | 'neutral',
        trendLabel: k.trendLabel || k.description || '',
        iconName: (k.iconName || k.icon || 'Activity') as any,
        statusColor: (k.statusColor || k.color || 'blue') as any,
      }));

      // Map live cameras
      const liveCameras: LiveCamera[] = (s.cameras || s.liveCameras || []).map((c: any) => ({
        id: c.id,
        name: c.name,
        code: c.code || c.id,
        location: c.location || 'Station Area',
        zone: (c.zone || 'Platform') as any,
        streamUrl: c.streamUrl || `/api/cameras/${c.id}/stream`,
        resolution: c.resolution || '1080p @ 30 FPS',
        fps: c.fps || 30,
        bitrate: c.bitrate || '4.2 Mbps',
        latency: c.latency || 16,
        status: (c.status === 'ONLINE' || c.status === 'Online' ? 'Online' : 'Offline') as any,
        isRecording: c.isRecording ?? true,
        peopleCount: c.peopleCount ?? 0,
        activeAlertsCount: c.activeAlerts ?? 0,
        aiModel: c.aiModel || 'YOLOv8 + ByteTrack',
        health: c.health,
      }));

      // Map crowd analytics (passengerVolume from server → CrowdAnalyticsPoint shape)
      const rawCrowd: any[] = s.passengerVolume || s.crowdAnalytics || [];
      const crowdAnalytics: CrowdAnalyticsPoint[] = rawCrowd.map((d: any) => ({
        time: d.time || d.hour || '',
        peopleCount: d.passengers || d.peopleCount || d.count || 0,
        platform1: d.platform1 || 0,
        platform2: d.platform2 || 0,
        concourse: d.concourse || 0,
        waitingHall: d.waitingHall || 0,
        threshold: d.threshold || 3500,
      })) as any[];

      // Map recent alerts
      const recentAlerts: RecentAlert[] = (s.recentAlerts || []).map((a: any) => ({
        id: a.id,
        alertCode: a.id || a.alertCode,
        timestamp: a.time || a.timestamp || '',
        timeAgo: a.timeAgo || 'Just now',
        cameraCode: a.camera || a.cameraCode || 'CAM-01',
        cameraName: a.camera || a.cameraName || 'CAM-01',
        location: a.location || 'Main Concourse',
        event: a.type || a.event || 'Security Alert',
        category: (a.type || a.category || 'Intrusion') as any,
        severity: (a.severity || 'Medium') as any,
        status: (a.status || 'Active') as any,
        confidence: a.confidence || 90,
        assignedOfficer: a.assignedOfficer,
      }));

      const systemPerformance: SystemPerformance = {
        cpu: {
          usagePercent: t.cpu?.usagePercent || 0,
          cores: t.cpu?.cores || 0,
          model: t.cpu?.model || 'Unknown',
          temperature: t.cpu?.temperatureC || 40,
        },
        memory: {
          usedGb: t.memory?.usedGB || 0,
          totalGb: t.memory?.totalGB || 0,
          usagePercent: t.memory?.usagePercent || 0,
          type: t.memory?.ramType || 'Unknown',
        },
        storage: {
          usedTb: parseFloat((t.storage?.usedGB / 1024).toFixed(2)) || 0,
          totalTb: parseFloat((t.storage?.totalGB / 1024).toFixed(2)) || 0,
          usagePercent: t.storage?.usagePercent || 0,
          poolType: 'NVMe',
        },
        gpu: {
          name: t.gpu?.name || 'Unknown',
          vramUsedGb: (t.gpu?.vramGB || 8) * (t.gpu?.usagePercent || 0) / 100,
          vramTotalGb: t.gpu?.vramGB || 0,
          loadPercent: t.gpu?.usagePercent || 0,
          tempC: t.gpu?.temperatureC || 0,
        },
        inference: {
          avgLatencyMs: 24, // Real inference latency could come from socket later
          p99LatencyMs: 35,
          framesProcessedSec: 60,
          activeModels: 2,
        },
      } as any;

      return {
        railwayStatus,
        kpiCards,
        liveCameras,
        crowdAnalytics,
        alertDistribution: s.alertDistribution || [],
        recentAlerts,
        timelineIncidents: s.timelineIncidents || [],
        cameraHealthList: s.cameraHealthList || [],
        systemPerformance,
      };
    } catch (err) {
      console.error('Failed to fetch dashboard summary:', err);
      throw err;
    }
  }


  async getRailwayStatus(): Promise<RailwayStatus> {
    const summary = await this.getDashboardSummary();
    return summary.railwayStatus;
  }

  async getKPIMetrics(): Promise<KPIMetric[]> {
    const summary = await this.getDashboardSummary();
    return summary.kpiCards;
  }

  async getLiveCameras(): Promise<LiveCamera[]> {
    try {
      const cameras = await apiService.getCameras();
      return cameras.map((c: any) => ({
        id: c.id,
        name: c.name,
        code: c.code || c.id,
        location: c.location || 'Station Area',
        zone: c.zone || 'Platform',
        streamUrl: c.streamUrl || `/api/cameras/${c.id.toLowerCase()}/stream`,
        resolution: c.resolution || '1080p @ 30 FPS',
        fps: c.fps || 30,
        bitrate: c.bitrate || '4.2 Mbps',
        latency: c.latency || 16,
        status: (c.status === 'ONLINE' ? 'Online' : 'Offline') as any,
        isRecording: c.isRecording ?? true,
        crowdDensity: c.crowdDensity || 50,
        activeAlerts: c.activeAlerts || 0,
        health: c.health ? {
          connection: c.health.connectionStatus || 'STABLE',
          uptime: c.health.uptime || '99.8%',
          protocol: c.health.streamProtocol || 'RTSP / H.264',
          storageStatus: c.health.storageStatus || 'Normal',
          maintenanceStatus: c.health.maintenanceStatus || 'Optimal',
        } : undefined,
      }));
    } catch (err) {
      console.error('Failed to fetch live cameras:', err);
      return [];
    }
  }

  async getCrowdAnalytics(): Promise<CrowdDataPoint[]> {
    try {
      const data = await apiService.getDashboardCrowd();
      return data.density24h || [];
    } catch (err) {
      console.error('Failed to fetch crowd analytics:', err);
      return [];
    }
  }

  async getAlertDistribution(): Promise<AlertDistribution[]> {
    try {
      const data = await apiService.getDashboardAlerts();
      return data.distribution || [];
    } catch (err) {
      console.error('Failed to fetch alert distribution:', err);
      return [];
    }
  }

  async getRecentAlerts(): Promise<RecentAlert[]> {
    try {
      const alerts = await apiService.getAlerts();
      return alerts.map((a: any) => ({
        id: a.id,
        alertCode: a.alertCode || a.id,
        timestamp: a.timestamp ? new Date(a.timestamp).toLocaleTimeString() : 'Just now',
        timeAgo: a.timeAgo || 'Just now',
        cameraCode: a.camera?.code || a.cameraId || 'CAM-01',
        cameraName: a.camera?.name || a.cameraId || 'CAM-01',
        location: a.camera?.location || 'Main Concourse',
        event: a.eventTitle || a.event || 'Security Alert',
        category: (a.category || 'Intrusion') as any,
        severity: (a.severity === 'CRITICAL' ? 'Critical' : a.severity === 'HIGH' ? 'High' : a.severity === 'MEDIUM' ? 'Medium' : a.severity === 'LOW' ? 'Low' : 'Medium') as any,
        status: (a.status === 'ACTIVE' ? 'Active' : a.status === 'INVESTIGATING' ? 'Investigating' : 'Resolved') as any,
        confidence: a.confidence || 95,
        assignedOfficer: a.assignedOfficer,
      }));
    } catch (err) {
      console.error('Failed to fetch recent alerts:', err);
      return [];
    }
  }

  async updateAlertStatus(alertId: string, status: AlertStatus): Promise<RecentAlert | null> {
    try {
      const backendStatus = status === 'Active' ? 'ACTIVE' : status === 'Investigating' ? 'INVESTIGATING' : 'RESOLVED';
      const updated = await apiService.updateAlertStatus(alertId, backendStatus);
      return {
        id: updated.id,
        alertCode: updated.alertCode || updated.id,
        timestamp: new Date(updated.timestamp).toLocaleTimeString(),
        timeAgo: 'Just now',
        cameraCode: updated.camera?.code || updated.cameraId || 'CAM-01',
        cameraName: updated.camera?.name || updated.cameraId || 'CAM-01',
        location: updated.camera?.location || 'Main Concourse',
        event: updated.eventTitle,
        category: updated.category as any,
        severity: (updated.severity === 'CRITICAL' ? 'Critical' : updated.severity === 'HIGH' ? 'High' : 'Medium') as any,
        status,
        confidence: updated.confidence,
        assignedOfficer: updated.assignedOfficer,
      };
    } catch (err) {
      console.error('Failed to update alert status:', err);
      return null;
    }
  }

  async getTimelineIncidents(): Promise<TimelineIncident[]> {
    try {
      const incidents = await apiService.getIncidents();
      return incidents.map((i: any) => ({
        id: i.id,
        incidentId: i.incidentCode || i.id,
        title: i.eventTitle,
        description: `${i.eventTitle} detected on ${i.camera?.name || i.cameraId}.`,
        time: i.dispatchTime || new Date(i.detectionTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        category: i.category as any,
        severity: (i.severity === 'CRITICAL' ? 'Critical' : i.severity === 'HIGH' ? 'High' : 'Medium') as any,
        camera: i.camera?.name || i.cameraId,
        status: (i.status === 'ACTIVE' ? 'Active' : i.status === 'INVESTIGATING' ? 'Investigating' : 'Resolved') as any,
        acknowledged: i.status !== 'ACTIVE',
        assignedOfficer: i.assignedOfficer,
        duration: i.duration,
      }));
    } catch (err) {
      console.error('Failed to fetch timeline incidents:', err);
      return [];
    }
  }

  async acknowledgeIncident(incidentId: string): Promise<TimelineIncident | null> {
    try {
      const updated = await apiService.updateIncidentStatus(incidentId, 'INVESTIGATING');
      return {
        id: updated.id,
        incidentId: updated.incidentCode || updated.id,
        title: updated.eventTitle,
        description: `${updated.eventTitle} acknowledged by SOC Operator.`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        category: updated.category as any,
        severity: (updated.severity === 'CRITICAL' ? 'Critical' : updated.severity === 'HIGH' ? 'High' : 'Medium') as any,
        camera: updated.camera?.name || updated.cameraId,
        status: 'Investigating',
        acknowledged: true,
        assignedOfficer: updated.assignedOfficer,
      };
    } catch (err) {
      console.error('Failed to acknowledge incident:', err);
      return null;
    }
  }

  async getCameraHealthList(): Promise<CameraHealth[]> {
    try {
      const cameras = await apiService.getCameras();
      return cameras.map((c: any) => ({
        id: c.id,
        name: c.name,
        code: c.code || c.id,
        location: c.location || 'Platform Sector',
        status: (c.status === 'ONLINE' ? 'Online' : 'Offline') as any,
        uptime: c.health?.uptime || '99.8%',
        fps: c.fps || 30,
        latency: c.latency || 16,
        lastPing: 'Live (<1s ago)',
        firmware: 'v4.8.2-rtsp',
        ipAddress: `192.168.10.${parseInt(c.id.replace(/\D/g, '') || '1', 10) + 10}`,
        connection: (c.health?.connectionStatus || 'STABLE') as any,
      }));
    } catch (err) {
      console.error('Failed to fetch camera health list:', err);
      return [];
    }
  }

  async getSystemPerformance(): Promise<SystemPerformance> {
    try {
      const status = await apiService.getSystemStatus();
      return {
        cpu: {
          usagePercent: status.cpuUsage || 28,
          cores: 16,
          model: 'Xeon',
          temperature: 55,
        },
        memory: {
          usedGb: Math.round((status.ramUsage || 42) * 64 / 100),
          totalGb: 64,
          usagePercent: status.ramUsage || 42,
          type: 'DDR5',
        },
        storage: {
          usedTb: 4.2,
          totalTb: 10,
          usagePercent: Math.round(4.2 / 10 * 100),
          poolType: 'NVMe',
        },
        gpu: {
          name: 'RTX 6000',
          vramUsedGb: 12,
          vramTotalGb: 24,
          loadPercent: status.gpuUsage || 36,
          tempC: 62,
        },
        inference: {
          avgLatencyMs: status.inferenceLatencyMs || 16,
          p99LatencyMs: (status.inferenceLatencyMs || 16) + 12,
          framesProcessedSec: status.fps || 30,
          activeModels: 2,
        },
      };
    } catch (err) {
      console.error('Failed to fetch system performance:', err);
      return {
        cpu: { usagePercent: 0, cores: 16, model: 'Xeon', temperature: 0 },
        memory: { usedGb: 0, totalGb: 64, usagePercent: 0, type: 'DDR5' },
        storage: { usedTb: 0, totalTb: 10, usagePercent: 0, poolType: 'NVMe' },
        gpu: { name: 'RTX 6000', vramUsedGb: 0, vramTotalGb: 24, loadPercent: 0, tempC: 0 },
        inference: { avgLatencyMs: 0, p99LatencyMs: 0, framesProcessedSec: 0, activeModels: 0 },
      };
    }
  }
}

export const dashboardService = new DashboardService();
