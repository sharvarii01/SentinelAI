import { prisma } from '../db';
import { AlertStatus, IncidentSeverity } from '@prisma/client';
import { socketEvents } from '../sockets/socket.manager';

export class AlertService {
  async getAlerts(query?: {
    search?: string;
    severity?: string;
    status?: string;
    category?: string;
    cameraId?: string;
    minConfidence?: number;
  }) {
    const where: any = {};

    if (query?.search) {
      where.OR = [
        { alertCode: { contains: query.search, mode: 'insensitive' } },
        { eventTitle: { contains: query.search, mode: 'insensitive' } },
        { category: { contains: query.search, mode: 'insensitive' } },
        { assignedOfficer: { contains: query.search, mode: 'insensitive' } },
      ];
    }

    if (query?.severity && query.severity !== 'ALL') {
      where.severity = query.severity.toUpperCase() as IncidentSeverity;
    }

    if (query?.status && query.status !== 'ALL') {
      where.status = query.status.toUpperCase() as AlertStatus;
    }

    if (query?.category && query.category !== 'ALL') {
      where.category = query.category;
    }

    if (query?.cameraId && query.cameraId !== 'ALL') {
      where.cameraId = query.cameraId;
    }

    if (query?.minConfidence) {
      where.confidence = { gte: Number(query.minConfidence) };
    }

    const alerts = await prisma.alert.findMany({
      where,
      include: {
        camera: true,
        incident: true,
      },
      orderBy: { timestamp: 'desc' },
    });

    return alerts.map((a) => ({
      id: a.alertCode,
      alertCode: a.alertCode,
      camera: a.cameraId || 'CAM-01',
      type: a.category,
      category: a.category,
      location: a.camera?.location || 'Platform 1 North End',
      time: a.timestamp.toLocaleTimeString('en-US', { hour12: false }),
      timestamp: a.timestamp.toISOString(),
      severity: a.severity.charAt(0).toUpperCase() + a.severity.slice(1).toLowerCase(),
      status: a.status.charAt(0).toUpperCase() + a.status.slice(1).toLowerCase(),
      confidence: a.confidence,
      assignedOfficer: a.assignedOfficer || 'Unassigned',
      message: a.message,
      incidentId: a.incidentId,
    }));
  }

  async getAlertById(id: string) {
    const alert = await prisma.alert.findFirst({
      where: {
        OR: [{ id }, { alertCode: id }],
      },
      include: {
        camera: true,
        incident: {
          include: {
            timelineEvents: {
              orderBy: { createdAt: 'asc' },
            },
          },
        },
      },
    });
    return alert;
  }

  async updateAlertStatus(id: string, status: 'Active' | 'Acknowledged' | 'Investigating' | 'Resolved') {
    const prismaStatus = status.toUpperCase() as AlertStatus;
    const updated = await prisma.alert.update({
      where: { alertCode: id },
      data: { status: prismaStatus },
      include: { camera: true, incident: true },
    });

    socketEvents.emitAlertUpdated(updated);
    return updated;
  }

  async assignOfficer(id: string, officerName: string) {
    const updated = await prisma.alert.update({
      where: { alertCode: id },
      data: {
        assignedOfficer: officerName,
        status: AlertStatus.INVESTIGATING,
      },
      include: { camera: true, incident: true },
    });

    if (updated.incidentId) {
      await prisma.incident.update({
        where: { id: updated.incidentId },
        data: {
          assignedOfficer: officerName,
          officerStatus: 'En Route',
          status: 'INVESTIGATING',
        },
      });

      await prisma.timelineEvent.create({
        data: {
          time: new Date().toLocaleTimeString('en-US', { hour12: false }),
          description: `Assigned duty officer ${officerName} to handle alert ${updated.alertCode}.`,
          actor: 'SOC Controller',
          type: 'dispatch',
          incidentId: updated.incidentId,
          cameraId: updated.cameraId,
        },
      });
    }

    socketEvents.emitAlertUpdated(updated);
    return updated;
  }
}

export const alertService = new AlertService();
