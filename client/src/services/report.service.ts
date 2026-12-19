import { apiService } from './api';
import { incidentStore } from './incidentStore';
import type {
  CameraReportData,
  CrowdReportData,
  DailyReportData,
  GeneratedReportItem,
  GenerateReportFormState,
  ReportSummaryKPIs,
  ShiftReportData,
} from '../types/reports.types';
import { format, parseISO } from 'date-fns';

export class ReportService {
  getSummaryKPIs(): ReportSummaryKPIs {
    return incidentStore.getOverallKPIs();
  }

  getDailyReport(dateInput: Date | string = new Date('2026-08-08')): DailyReportData {
    const targetDate = typeof dateInput === 'string' ? parseISO(dateInput) : dateInput;
    const dateStr = format(targetDate, 'yyyy-MM-dd');
    const formattedDate = format(targetDate, 'dd MMMM yyyy');
    const dayIncidents = incidentStore.getIncidentsForDate(targetDate);
    const daySummary = incidentStore.getDaySummary(targetDate);

    const importantIncidents = dayIncidents.filter(
      (i) => i.severity === 'Critical' || i.severity === 'Warning' || i.severity === 'High'
    );

    const highlights: string[] = [];
    if (daySummary.criticalCount > 0) {
      highlights.push(`${daySummary.criticalCount} critical security incidents detected and addressed.`);
    }
    if (daySummary.resolvedCount > 0) {
      highlights.push(`${daySummary.resolvedCount} alerts verified and resolved by on-duty RPF personnel.`);
    }
    if (daySummary.activeCount > 0) {
      highlights.push(`${daySummary.activeCount} active incidents currently under live investigation.`);
    }
    if (highlights.length === 0) {
      highlights.push('Normal station operations across all platforms and entry gates with zero high-severity incidents.');
    }

    return {
      date: dateStr,
      formattedDate,
      stationName: 'New Delhi Central (NDLS)',
      division: 'Delhi Division · Northern Railway',
      commander: 'Inspector R. K. Sharma (RPF Commander)',
      summary: daySummary,
      highlights,
      importantIncidents,
      operationalNotes: [
        'All AI edge inference pipelines operating at optimal 16ms latency threshold.',
        'RPF quick response teams deployed across main passenger concourses.',
        'Continuous thermal perimeter guard active on South Yard shunting lines.',
      ],
    };
  }

  getCrowdReport(): CrowdReportData {
    const incidents = incidentStore.getAllIncidents();
    const crowdIncidents = incidents.filter((i) => i.category === 'Overcrowding');

    return {
      date: format(new Date(), 'dd MMMM yyyy'),
      peakPassengerCount: 3840,
      peakTime: '18:30 IST (Evening Express Rush)',
      averagePlatformDensity: '58%',
      highRiskPlatforms: ['Platform 3', 'Platform 1 Main Footover Bridge'],
      bottlenecksDetected: crowdIncidents.length,
      hourlySurge: [
        { hour: '06:00', count: 1200, densityPercent: 32 },
        { hour: '08:00', count: 2850, densityPercent: 72 },
        { hour: '10:00', count: 3200, densityPercent: 81 },
        { hour: '12:00', count: 2100, densityPercent: 54 },
        { hour: '14:00', count: 1850, densityPercent: 48 },
        { hour: '16:00', count: 2900, densityPercent: 74 },
        { hour: '18:00', count: 3840, densityPercent: 92 },
        { hour: '20:00', count: 3400, densityPercent: 84 },
        { hour: '22:00', count: 1950, densityPercent: 51 },
      ],
      recommendations: [
        'Deploy additional platform marshals on Platform 2 and 3 during 17:30–19:30 rush window.',
        'Open auxiliary luggage scanner Lane 4 at Main Concourse during surge peaks.',
        'Maintain automatic PA crowd advisory broadcasts when density exceeds 75%.',
      ],
    };
  }

  getCameraReport(): CameraReportData {
    return {
      date: format(new Date(), 'dd MMMM yyyy'),
      totalCameras: 30,
      onlineCameras: 28,
      offlineCameras: 2,
      fleetUptime: '99.4%',
      bandwidthUsageMbps: 48.2,
      storageUsedTB: 42.8,
      storageTotalTB: 64.0,
      cameras: [
        {
          id: 'cam-01',
          code: 'CAM-01',
          name: 'Platform 1 - Central Overpass',
          location: 'Platform 1 Central Overpass',
          zone: 'Platform',
          status: 'Online',
          healthScore: 98,
          fps: 30,
          latencyMs: 14,
          resolution: '4K Ultra HD',
          streamProtocol: 'RTSP / H.264',
          uptime: '99.9%',
          aiModel: 'Crowd Density & Flow',
          lastIncident: 'None in last 24h',
        },
        {
          id: 'cam-02',
          code: 'CAM-02',
          name: 'Platform 2 - North Overpass',
          location: 'Platform 2 North Overpass',
          zone: 'Platform',
          status: 'Online',
          healthScore: 94,
          fps: 30,
          latencyMs: 16,
          resolution: '4K Ultra HD',
          streamProtocol: 'RTSP / H.264',
          uptime: '99.7%',
          aiModel: 'Crowd Density & Flow',
          lastIncident: 'Overcrowding Alert',
        },
        {
          id: 'cam-03',
          code: 'CAM-17',
          name: 'High Voltage Substation Corridor',
          location: 'Relay Room Tier 2',
          zone: 'Restricted Zone',
          status: 'Online',
          healthScore: 99,
          fps: 30,
          latencyMs: 18,
          resolution: '4K Ultra HD',
          streamProtocol: 'RTSP / H.264',
          uptime: '100%',
          aiModel: 'Geofence Neural Guard',
          lastIncident: 'Unauthorized Access',
        },
        {
          id: 'cam-04',
          code: 'CAM-12',
          name: 'South Yard Track Boundary Post 4',
          location: 'South Yard Boundary',
          zone: 'Track Perimeter',
          status: 'Online',
          healthScore: 96,
          fps: 60,
          latencyMs: 22,
          resolution: '1080p Thermal',
          streamProtocol: 'RTSP / H.264',
          uptime: '99.5%',
          aiModel: 'Intrusion Vector AI',
          lastIncident: 'Perimeter Cut Sensor',
        },
      ],
    };
  }

  getShiftReport(): ShiftReportData {
    const kpis = incidentStore.getOverallKPIs();
    return {
      shiftName: 'Alpha Shift',
      shiftTiming: '06:00 – 14:00 IST',
      commander: 'Inspector R. K. Sharma (RPF)',
      activeOfficers: 18,
      totalIncidents: kpis.totalIncidents,
      resolvedIncidents: kpis.resolvedIncidents,
      pendingIncidents: kpis.activeIncidents,
      criticalIncidents: kpis.criticalIncidents,
      avgResponseTime: `${kpis.avgResponseTimeMinutes} minutes`,
      importantNotes: [
        'Platform 4 requires continued monitoring due to repeated intrusion alerts during express shunting.',
        'Auxiliary Luggage Scanner Lane 4 operationalized during peak morning rush.',
        'QRT Unit 2 stationed at South Yard Signal Post 4 for elevated perimeter surveillance.',
        'Substation Tier 2 corridor access locks checked and verified by Security Lead Manoj.',
      ],
      checklist: [
        { id: 'c1', item: 'Fleet Camera Health Diagnostics (28/30 Online)', completed: true },
        { id: 'c2', item: 'AI Object & Perimeter Boundary Sensor Calibration', completed: true },
        { id: 'c3', item: 'RPF Platform Patrol Unit Shift Briefing & Allocation', completed: true },
        { id: 'c4', item: 'Critical Alert Resolution Log & FIR Handover verification', completed: true },
        { id: 'c5', item: 'Bravo Shift Commander In-Person Handover Log sign-off', completed: false },
      ],
    };
  }

  async getGeneratedReports(): Promise<GeneratedReportItem[]> {
    try {
      const reports = await apiService.getReports();
      return reports.map((r: any) => ({
        id: r.id,
        reportNumber: r.reportNumber,
        name: r.name,
        type: r.type,
        generatedAt: r.generatedAt,
        period: r.period || r.dateRange,
        status: r.status,
        station: r.stationName || 'New Delhi Central (NDLS)',
        division: r.division || 'Delhi Division · Northern Railway',
        author: r.author || 'Inspector R. K. Sharma (RPF Commander)',
        dataSnapshot: {
          summaryKPIs: r.summaryKPIs || incidentStore.getOverallKPIs(),
          incidentCount: r.incidentCount || 0,
          dateRangeLabel: r.dateRange || 'Live Real-time Window',
        },
      }));
    } catch (err) {
      console.warn('⚠️ [ReportService] Failed fetching reports from API:', err);
      return [];
    }
  }

  async generateNewReport(formData: GenerateReportFormState): Promise<GeneratedReportItem> {
    try {
      const created = await apiService.generateReport({
        type: formData.reportType,
        dateRange: formData.dateRange,
      });

      return {
        id: created.id,
        reportNumber: created.reportNumber,
        name: created.name,
        type: created.type,
        generatedAt: created.generatedAt,
        period: created.period || created.dateRange,
        status: created.status,
        station: created.stationName || 'New Delhi Central (NDLS)',
        division: created.division || 'Delhi Division · Northern Railway',
        author: created.author || 'Inspector R. K. Sharma (RPF Commander)',
        dataSnapshot: {
          summaryKPIs: created.summaryKPIs || incidentStore.getOverallKPIs(),
          incidentCount: created.incidentCount || 0,
          dateRangeLabel: formData.dateRange,
        },
      };
    } catch (err) {
      console.error('Failed generating report in backend:', err);
      throw err;
    }
  }

  exportIncidentsCSV(): string {
    const incidents = incidentStore.getAllIncidents();
    const headers = [
      'Incident ID',
      'Alert Ref',
      'Title',
      'Category',
      'Severity',
      'Status',
      'Detection Time',
      'Camera',
      'Location',
      'Zone',
      'AI Confidence (%)',
      'Assigned Officer',
      'Action Taken',
      'Resolved By',
      'Resolution Time',
    ];

    const rows = incidents.map((inc) => [
      `"${inc.incidentId}"`,
      `"${inc.id}"`,
      `"${inc.eventTitle.replace(/"/g, '""')}"`,
      `"${inc.category}"`,
      `"${inc.severity}"`,
      `"${inc.status}"`,
      `"${inc.detectionTime}"`,
      `"${inc.cameraCode}"`,
      `"${inc.location.replace(/"/g, '""')}"`,
      `"${inc.zone}"`,
      `"${inc.confidence}"`,
      `"${(inc.assignedOfficer || '').replace(/"/g, '""')}"`,
      `"${(inc.actionTaken || '').replace(/"/g, '""')}"`,
      `"${(inc.resolvedBy || '').replace(/"/g, '""')}"`,
      `"${inc.resolutionTime || ''}"`,
    ]);

    return [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  }

  async exportReports(dataType: string = 'incidents', fileFormat: string = 'csv'): Promise<void> {
    try {
      // Try to export via backend first
      const blob = await apiService.exportIncidentsCSV();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', `SentinelAI_${dataType}_${format(new Date(), 'yyyyMMdd_HHmm')}.${fileFormat}`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch {
      // Fallback: generate CSV from incidentStore locally
      const csv = this.exportIncidentsCSV();
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
      link.setAttribute('download', `SentinelAI_${dataType}_${timestamp}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }
  }
}

export const reportService = new ReportService();
export const reportsService = reportService;
