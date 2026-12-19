import { prisma } from '../db';
import * as os from 'os';

export class DashboardService {
  async getSummary() {
    const station = await prisma.station.findFirst({
      where: { code: 'NDLS' },
    });

    const cameras = await prisma.camera.findMany({
      include: {
        health: true,
      },
      orderBy: { id: 'asc' },
    });

    const activeIncidents = await prisma.incident.findMany({
      where: { status: { in: ['ACTIVE', 'INVESTIGATING'] } },
      include: { camera: true },
      orderBy: { detectionTime: 'desc' },
      take: 10,
    });

    const recentAlerts = await prisma.alert.findMany({
      include: { camera: true },
      orderBy: { timestamp: 'desc' },
      take: 10,
    });

    const crowdMetrics = await prisma.crowdMetric.findMany({
      orderBy: { timestamp: 'asc' },
      take: 24,
    });

    const criticalIncidentsCount = await prisma.incident.count({
      where: {
        severity: 'CRITICAL',
        status: { in: ['ACTIVE', 'INVESTIGATING'] },
      },
    });

    const totalActiveThreats = activeIncidents.length;
    // Count ONLINE and PROCESSING as active/live
    const onlineCamerasCount = cameras.filter((c) => c.status === 'ONLINE' || c.status === 'PROCESSING').length;

    // Build 24-hour passenger volume curve
    const passengerVolume = crowdMetrics.map((m) => ({
      time: m.timeLabel,
      passengers: m.peopleCount,
      threshold: m.threshold,
    }));

    // Current latest metric
    const latestCrowd = crowdMetrics[crowdMetrics.length - 1];
    const avgDensity = latestCrowd ? `${Math.round(latestCrowd.avgDensity)}%` : '0%';

    return {
      station: {
        name: station?.name || 'New Delhi Central',
        code: station?.code || 'NDLS',
        division: station?.division || 'Northern Railway / Delhi Division',
        socStatus: station?.socStatus || 'NORMAL',
        currentShift: station?.currentShift || 'Shift 02 · 14:00 - 22:00',
        shiftCommander: station?.shiftCommander || 'Commander R. K. Sharma (SOC-Lead)',
        activeOfficers: station?.activeOfficers || 18,
        securityLevel: station?.securityLevel || 'ALPHA-II SECURE',
        weather: station?.weather || '32°C · Clear Sky · 64% Humidity',
      },
      kpi: [
        {
          id: '1',
          title: 'Active Threat Vectors',
          value: totalActiveThreats,
          change: totalActiveThreats > 0 ? 1 : 0,
          trend: totalActiveThreats > 2 ? 'up' : 'neutral',
          trendLabel: 'vs last shift',
          iconName: 'AlertTriangle',
          statusColor: totalActiveThreats > 0 ? 'rose' : 'emerald',
        },
        {
          id: '2',
          title: 'Critical Priority Incidents',
          value: criticalIncidentsCount,
          change: 0,
          trend: 'neutral',
          trendLabel: 'Immediate triage',
          iconName: 'ShieldAlert',
          statusColor: criticalIncidentsCount > 0 ? 'rose' : 'emerald',
        },
        {
          id: '3',
          title: 'Avg AI Triaging Latency',
          // Use average latency from cameras that have telemetry, fallback to null
          value: (() => {
            const camsWithLatency = cameras.filter(c => c.latency && c.latency > 0);
            if (camsWithLatency.length === 0) return null;
            const avg = camsWithLatency.reduce((s, c) => s + (c.latency || 0), 0) / camsWithLatency.length;
            return Math.round(avg);
          })(),
          formattedValue: (() => {
            const camsWithLatency = cameras.filter(c => c.latency && c.latency > 0);
            if (camsWithLatency.length === 0) return '— ms';
            const avg = camsWithLatency.reduce((s, c) => s + (c.latency || 0), 0) / camsWithLatency.length;
            return `${Math.round(avg)} ms`;
          })(),
          change: 0,
          trend: 'neutral' as const,
          trendLabel: 'Real-time inference',
          iconName: 'Zap',
          statusColor: 'emerald',
        },
        {
          id: '4',
          title: 'Online RTSP Stream Fleet',
          value: onlineCamerasCount,
          formattedValue: `${onlineCamerasCount} / ${cameras.length}`,
          change: 0,
          trend: 'neutral',
          trendLabel: '100% video health',
          iconName: 'Camera',
          statusColor: onlineCamerasCount === cameras.length ? 'emerald' : 'amber',
        },
        {
          id: '5',
          title: 'Avg Platform Flow Density',
          value: parseInt(avgDensity, 10) || 0,
          formattedValue: avgDensity,
          change: 0,
          trend: 'up',
          trendLabel: 'Safe threshold (<80%)',
          iconName: 'Users',
          statusColor: 'blue',
        },
        {
          id: '6',
          title: 'Track Intrusion Vectors',
          // Match all intrusion-related AI event types
          value: activeIncidents.filter((i) =>
            i.category === 'TRACK_INTRUSION' ||
            i.category === 'INTRUSION' ||
            i.category === 'RESTRICTED_AREA_ENTRY'
          ).length,
          change: 0,
          trend: 'neutral' as const,
          trendLabel: 'Restricted perimeter',
          iconName: 'Activity',
          statusColor: 'amber',
        },
      ],
      passengerVolume,
      recentAlerts: recentAlerts.map((a) => ({
        id: a.alertCode,
        camera: a.cameraId || 'CAM-01',
        type: a.category,
        location: a.camera?.location || 'Platform 1 North',
        time: a.timestamp.toLocaleTimeString('en-US', { hour12: false }),
        severity: a.severity.charAt(0).toUpperCase() + a.severity.slice(1).toLowerCase(),
        status: a.status.charAt(0).toUpperCase() + a.status.slice(1).toLowerCase(),
        confidence: a.confidence,
        assignedOfficer: a.assignedOfficer || 'Unassigned',
      })),
      cameras: cameras.map((c) => ({
        id: c.id,
        code: c.code,
        name: c.name,
        location: c.location,
        zone: c.zone,
        status: c.status.charAt(0).toUpperCase() + c.status.slice(1).toLowerCase(),
        resolution: c.resolution,
        fps: c.fps,
        latency: c.latency,
        streamUrl: c.streamUrl,
        bitrate: c.bitrate,
        isRecording: c.isRecording,
        peopleCount: c.peopleCount,
        healthPercentage: c.health?.healthPercentage ?? null,
        storageStatus: c.health?.storageStatus ?? null,
        maintenanceStatus: c.health?.maintenanceStatus ?? null,
      })),
      systemPerformance: {
        cpuUsage: `${Math.round(os.loadavg()[0] * 100 / (os.cpus().length || 1))}%`,
        memoryUsage: `${((os.totalmem() - os.freemem()) / 1024 / 1024 / 1024).toFixed(1)} / ${(os.totalmem() / 1024 / 1024 / 1024).toFixed(1)} GB`,
        gpuCompute: 'GPU Metrics handled by AI Service',
        gpuVram: 'N/A',
        inferenceLatency: 'Real-time via AI Service',
        rtspInbound: `${(onlineCamerasCount * 4.2).toFixed(1)} Mbps`,
        uptime: `${Math.floor(os.uptime() / 86400)}d ${Math.floor((os.uptime() % 86400) / 3600)}h`,
      },
    };
  }
}

export const dashboardService = new DashboardService();
