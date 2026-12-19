import { prisma } from '../db';

export class TimelineService {
  async getTimelineEvents(params?: { date?: string; hour?: string; type?: string; cameraId?: string }) {
    const where: any = {};
    if (params?.cameraId && params.cameraId !== 'ALL') {
      where.cameraId = params.cameraId;
    }
    if (params?.type && params.type !== 'ALL') {
      where.type = params.type;
    }

    const events = await prisma.timelineEvent.findMany({
      where,
      include: {
        camera: true,
        incident: true,
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });

    return events.map((e) => ({
      id: e.id,
      time: e.time,
      description: e.description,
      actor: e.actor || 'System',
      type: e.type || 'detection',
      camera: e.cameraId || e.camera?.code || 'CAM-01',
      cameraName: e.camera?.name || 'Platform 1',
      incidentCode: e.incident?.incidentCode || undefined,
      severity: e.incident?.severity ? (e.incident.severity.charAt(0) + e.incident.severity.slice(1).toLowerCase()) : 'Medium',
      timestamp: e.createdAt.toISOString(),
    }));
  }

  async getMonthlyStats(monthStr?: string) {
    const totalIncidents = await prisma.incident.count();
    const resolvedIncidents = await prisma.incident.count({
      where: { status: 'RESOLVED' },
    });
    const criticalCount = await prisma.incident.count({
      where: { severity: 'CRITICAL' },
    });

    return {
      month: monthStr || '2026-08',
      totalEvents: totalIncidents,
      resolvedRate: totalIncidents > 0 ? `${Math.round((resolvedIncidents / totalIncidents) * 100)}%` : '100%',
      criticalCount,
      summary: 'Operational security timeline active across all 30 RTSP endpoints.',
    };
  }
}

export const timelineService = new TimelineService();
