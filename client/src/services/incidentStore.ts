import type {
  DayAlertSummary,
  IncidentAlert,
  IncidentCategory,
  IncidentSeverity,
  IncidentStatus,
  TimelineEvent,
} from '../types/timeline.types';
import type { ReportSummaryKPIs } from '../types/reports.types';
import { format, isSameDay, parseISO } from 'date-fns';
import { apiService } from './api';
import { socketService } from './socket.service';

const mapBackendIncident = (inc: any): IncidentAlert => {
  let cat: IncidentCategory = 'Intrusion';
  if (inc.category === 'Overcrowding') cat = 'Overcrowding';
  else if (inc.category === 'Unattended Object') cat = 'Unattended Object';
  else if (inc.category === 'Loitering') cat = 'Loitering';
  else if (inc.category === 'Unauthorized Access') cat = 'Unauthorized Access';
  else if (inc.category === 'Panic & Stampede Surge') cat = 'Panic & Stampede Surge';
  else if (inc.category === 'Track Intrusion') cat = 'Track Intrusion';
  else if (inc.category === 'Perimeter Cut') cat = 'Perimeter Cut';
  else if (inc.category === 'Luggage Scanner Jam') cat = 'Luggage Scanner Jam';

  let sev: IncidentSeverity = 'Medium';
  if (inc.severity === 'CRITICAL' || inc.severity === 'Critical') sev = 'Critical';
  else if (inc.severity === 'HIGH' || inc.severity === 'High') sev = 'High';
  else if (inc.severity === 'WARNING' || inc.severity === 'Warning') sev = 'Warning';
  else if (inc.severity === 'INFO' || inc.severity === 'Info') sev = 'Info';
  else if (inc.severity === 'LOW' || inc.severity === 'Low') sev = 'Low';

  let stat: IncidentStatus = 'Active';
  if (inc.status === 'INVESTIGATING' || inc.status === 'Investigating') stat = 'Investigating';
  else if (inc.status === 'RESOLVED' || inc.status === 'Resolved') stat = 'Resolved';

  const rawDate = inc.detectionTime ? new Date(inc.detectionTime) : null;
  const detectionDate = (rawDate && !isNaN(rawDate.getTime())) ? rawDate : new Date();
  const detectionIso = detectionDate.toISOString();

  let timelineEvents: TimelineEvent[] = [];
  if (Array.isArray(inc.timelineEvents) && inc.timelineEvents.length > 0) {
    timelineEvents = inc.timelineEvents.map((e: any) => ({
      id: e.id,
      time: e.time || format(detectionDate, 'HH:mm:ss'),
      description: e.description,
      actor: e.actor,
      type: e.type as any,
    }));
  } else {
    timelineEvents = [
      {
        id: `e-${inc.id}-1`,
        time: format(detectionDate, 'HH:mm:ss'),
        description: `${inc.eventTitle || 'Incident'} detected by AI sensor (${inc.confidence || 95}% confidence)`,
        type: 'detection',
      },
    ];
    if (stat === 'Investigating' || stat === 'Resolved') {
      timelineEvents.push({
        id: `e-${inc.id}-2`,
        time: inc.dispatchTime || format(detectionDate, 'HH:mm:ss'),
        description: `Officer ${inc.assignedOfficer || 'QRT'} dispatched to scene`,
        actor: inc.assignedOfficer,
        type: 'dispatch',
      });
    }
    if (stat === 'Resolved') {
      timelineEvents.push({
        id: `e-${inc.id}-3`,
        time: inc.resolutionTime || format(detectionDate, 'HH:mm:ss'),
        description: `Incident resolved: ${inc.actionTaken || 'Threat mitigated and perimeter secured.'}`,
        actor: inc.resolvedBy || inc.assignedOfficer,
        type: 'resolution',
      });
    }
  }

  return {
    id: inc.alertCode || inc.id,
    incidentId: inc.incidentCode || inc.id,
    eventTitle: inc.eventTitle || 'Security Event',
    category: cat,
    severity: sev,
    status: stat,
    detectionTime: detectionIso,
    duration: inc.duration || '04m 20s',
    confidence: inc.confidence ?? 95,
    detectionType: inc.detectionType || 'AI Object & Flow Analysis',
    detectionSource: inc.detectionSource || 'SentinelAI Neural Guard',
    cameraName: inc.camera?.name || inc.cameraId || 'CAM-01',
    cameraCode: inc.camera?.code || inc.cameraId || 'CAM-01',
    location: inc.camera?.location || 'Main Station Area',
    zone: inc.camera?.zone || 'Platform',
    cameraStatus: inc.camera?.status === 'OFFLINE' ? 'Offline' : 'Recording',
    fps: inc.camera?.fps ?? 30,
    resolution: inc.camera?.resolution || '1080p Full HD',
    streamStatus: `Live (${inc.camera?.latency || 16}ms latency)`,
    assignedOfficer: inc.assignedOfficer || 'RPF Quick Reaction Team',
    officerStatus: stat === 'Resolved' ? 'Available' : 'On Scene',
    dispatchTime: inc.dispatchTime,
    arrivalTime: inc.arrivalTime,
    resolutionStatus: inc.resolutionStatus,
    actionTaken: inc.actionTaken,
    resolutionNote: inc.resolutionNote,
    resolvedBy: inc.resolvedBy,
    resolutionTime: inc.resolutionTime,
    timelineEvents,
  };
};

class IncidentStore {
  private incidents: IncidentAlert[] = [];
  private listeners: Set<() => void> = new Set();
  private isInitialized = false;

  constructor() {
    this.init();
  }

  public async init() {
    if (this.isInitialized) return;
    this.isInitialized = true;

    // 1. Initial backend load from Prisma PostgreSQL
    try {
      const data = await apiService.getIncidents();
      if (Array.isArray(data)) {
        this.incidents = data.map(mapBackendIncident);
        this.notify();
      }
    } catch (err) {
      console.warn('⚠️ [IncidentStore] Could not load from backend:', err);
    }

    // 2. Real-time Socket.IO subscriptions
    socketService.subscribe('incident:new', (newInc) => {
      console.log('⚡ [IncidentStore] Real-time incident received:', newInc);
      const mapped = mapBackendIncident(newInc);
      this.incidents = [mapped, ...this.incidents.filter((i) => i.id !== mapped.id && i.incidentId !== mapped.incidentId)];
      this.notify();
    });

    socketService.subscribe('incident:updated', (updatedInc) => {
      const mapped = mapBackendIncident(updatedInc);
      const idx = this.incidents.findIndex((i) => i.id === mapped.id || i.incidentId === mapped.incidentId);
      if (idx !== -1) {
        this.incidents[idx] = mapped;
      } else {
        this.incidents = [mapped, ...this.incidents];
      }
      this.notify();
    });

    socketService.subscribe('incident:resolved', (resolvedInc) => {
      const mapped = mapBackendIncident(resolvedInc);
      const idx = this.incidents.findIndex((i) => i.id === mapped.id || i.incidentId === mapped.incidentId);
      if (idx !== -1) {
        this.incidents[idx] = mapped;
      }
      this.notify();
    });

    socketService.subscribe('alert:triggered', (newAlert) => {
      const mapped = mapBackendIncident(newAlert);
      this.incidents = [mapped, ...this.incidents.filter((i) => i.id !== mapped.id && i.incidentId !== mapped.incidentId)];
      this.notify();
    });
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify() {
    this.listeners.forEach((listener) => {
      try {
        listener();
      } catch (err) {
        console.error('Error in incidentStore listener:', err);
      }
    });
  }

  public getAllIncidents(): IncidentAlert[] {
    return [...this.incidents];
  }

  public getIncidentsForDate(dateInput: Date | string): IncidentAlert[] {
    const targetDate = typeof dateInput === 'string' ? parseISO(dateInput) : dateInput;
    return this.incidents.filter((incident) =>
      isSameDay(parseISO(incident.detectionTime), targetDate)
    );
  }

  public getIncidentById(id: string): IncidentAlert | undefined {
    return this.incidents.find((inc) => inc.id === id || inc.incidentId === id);
  }

  public getDaySummary(dateInput: Date | string): DayAlertSummary {
    const targetDate = typeof dateInput === 'string' ? parseISO(dateInput) : dateInput;
    const dateStr = format(targetDate, 'yyyy-MM-dd');
    const dayIncidents = this.getIncidentsForDate(targetDate);

    let criticalCount = 0;
    let warningCount = 0;
    let infoCount = 0;
    let activeCount = 0;
    let resolvedCount = 0;

    dayIncidents.forEach((inc) => {
      if (inc.severity === 'Critical') criticalCount++;
      else if (inc.severity === 'Warning' || inc.severity === 'High') warningCount++;
      else infoCount++;

      if (inc.status === 'Active' || inc.status === 'Investigating') activeCount++;
      else if (inc.status === 'Resolved') resolvedCount++;
    });

    return {
      date: dateStr,
      totalCount: dayIncidents.length,
      criticalCount,
      warningCount,
      infoCount,
      activeCount,
      resolvedCount,
    };
  }

  public getMonthSummaries(yearMonth: string): Record<string, DayAlertSummary> {
    const summaries: Record<string, DayAlertSummary> = {};
    const [year, month] = yearMonth.split('-').map(Number);
    const daysInMonth = new Date(year, month, 0).getDate();

    for (let day = 1; day <= daysInMonth; day++) {
      const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      const dateObj = new Date(year, month - 1, day);
      const summary = this.getDaySummary(dateObj);

      if (summary.totalCount > 0) {
        summaries[dateStr] = summary;
      }
    }

    return summaries;
  }

  public getOverallKPIs(): ReportSummaryKPIs {
    let critical = 0;
    let high = 0;
    let medium = 0;
    let low = 0;
    let active = 0;
    let resolved = 0;

    this.incidents.forEach((inc) => {
      if (inc.severity === 'Critical') critical++;
      else if (inc.severity === 'High' || inc.severity === 'Warning') high++;
      else if (inc.severity === 'Medium') medium++;
      else low++;

      if (inc.status === 'Active' || inc.status === 'Investigating') active++;
      else if (inc.status === 'Resolved') resolved++;
    });

    const total = this.incidents.length;
    const resolutionRate = total > 0 ? Number(((resolved / total) * 100).toFixed(1)) : 100;

    return {
      totalIncidents: total,
      criticalIncidents: critical,
      resolvedIncidents: resolved,
      activeIncidents: active,
      highIncidents: high,
      mediumIncidents: medium,
      lowIncidents: low,
      resolutionRate,
      avgResponseTimeMinutes: 3.8,
    };
  }

  public resolveIncident(
    id: string,
    data: {
      actionTaken: string;
      resolutionNotes: string;
      officer: string;
      resolutionStatus?: 'Resolved' | 'False Positive' | 'Escalated to RPF' | 'Cleared';
      resolutionTime?: string;
    }
  ): IncidentAlert | undefined {
    const incidentIndex = this.incidents.findIndex(
      (inc) => inc.id === id || inc.incidentId === id
    );
    if (incidentIndex === -1) return undefined;

    const incident = this.incidents[incidentIndex];
    const nowStr = data.resolutionTime || format(new Date(), 'HH:mm:ss');

    const updatedEvents: TimelineEvent[] = [
      ...incident.timelineEvents,
      {
        id: `e-${Date.now()}`,
        time: nowStr,
        description: `Incident resolved: ${data.actionTaken}`,
        actor: data.officer,
        type: 'resolution',
      },
    ];

    const updatedIncident: IncidentAlert = {
      ...incident,
      status: 'Resolved',
      resolutionStatus: data.resolutionStatus || 'Resolved',
      actionTaken: data.actionTaken,
      resolutionNote: data.resolutionNotes,
      resolvedBy: data.officer,
      resolutionTime: nowStr,
      officerStatus: 'Available',
      timelineEvents: updatedEvents,
    };

    this.incidents[incidentIndex] = updatedIncident;
    this.notify();

    // Async backend update to PostgreSQL
    apiService.resolveIncident(incident.id, data).catch((err) => {
      console.warn('⚠️ [IncidentStore] Backend resolveIncident failed:', err);
    });

    return updatedIncident;
  }

  public updateIncidentStatus(
    id: string,
    status: IncidentStatus,
    officer?: string
  ): IncidentAlert | undefined {
    const incidentIndex = this.incidents.findIndex(
      (inc) => inc.id === id || inc.incidentId === id
    );
    if (incidentIndex === -1) return undefined;

    const incident = this.incidents[incidentIndex];
    const nowStr = format(new Date(), 'HH:mm:ss');

    let desc = `Status updated to ${status}`;
    if (status === 'Investigating') {
      desc = officer
        ? `Investigating officer assigned: ${officer}`
        : 'Operator acknowledged alert and initiated investigation';
    } else if (status === 'Resolved') {
      desc = 'Incident marked as resolved by SOC Commander';
    }

    const updatedEvents: TimelineEvent[] = [
      ...incident.timelineEvents,
      {
        id: `e-${Date.now()}`,
        time: nowStr,
        description: desc,
        actor: officer || incident.assignedOfficer,
        type: status === 'Investigating' ? 'acknowledgement' : status === 'Resolved' ? 'resolution' : 'notification',
      },
    ];

    const updatedIncident: IncidentAlert = {
      ...incident,
      status,
      assignedOfficer: officer || incident.assignedOfficer,
      timelineEvents: updatedEvents,
    };

    this.incidents[incidentIndex] = updatedIncident;
    this.notify();

    // Async backend update to PostgreSQL
    const backendStatus = status === 'Active' ? 'ACTIVE' : status === 'Investigating' ? 'INVESTIGATING' : 'RESOLVED';
    apiService.updateIncidentStatus(incident.id, backendStatus, officer).catch((err) => {
      console.warn('⚠️ [IncidentStore] Backend updateIncidentStatus failed:', err);
    });

    return updatedIncident;
  }
}

export const incidentStore = new IncidentStore();
