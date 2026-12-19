import type { IncidentAlert } from './timeline.types';

export type ReportType = 'Security' | 'Daily' | 'Crowd' | 'Camera' | 'Incident' | 'Shift';
export type ReportDateRange = 'Today' | 'Yesterday' | 'Last 7 Days' | 'Custom';

export interface ReportSummaryKPIs {
  totalIncidents: number;
  criticalIncidents: number;
  resolvedIncidents: number;
  activeIncidents: number;
  highIncidents: number;
  mediumIncidents: number;
  lowIncidents: number;
  resolutionRate: number;
  avgResponseTimeMinutes: number;
}

export interface DailyReportData {
  date: string;
  formattedDate: string;
  stationName?: string;
  division?: string;
  commander?: string;
  summary: any;
  importantIncidents: IncidentAlert[];
  highlights: string[];
  operationalNotes?: string[];
}

export interface CrowdHourlyPoint {
  time: string;
  peopleCount: number;
  platform1: number;
  platform2: number;
  platform3: number;
  concourse: number;
  waitingHall: number;
  threshold: number;
}

export interface CrowdReportData {
  date?: string;
  totalPeopleDetected: number;
  peakCrowdTime: string;
  peakCrowdCount: number;
  mostCrowdedPlatform: string;
  mostCrowdedCapacity: number;
  crowdAlertsCount: number;
  averageDensity: number;
  hourlyDensity: CrowdHourlyPoint[];
  platformBreakdown: {
    platform: string;
    zone: string;
    currentCount: number;
    peakCount: number;
    capacityPct: number;
    status: 'Normal' | 'Moderate' | 'Surge';
  }[];
}

export interface CameraDiagnosticItem {
  id: string;
  code: string;
  name: string;
  location: string;
  zone: string;
  status: 'Online' | 'Offline' | 'Recording';
  healthScore: number;
  fps: number;
  latencyMs: number;
  resolution: string;
  streamProtocol: string;
  uptime: string;
  aiModel: string;
  lastIncident?: string;
}

export interface CameraReportData {
  date?: string;
  totalCameras: number;
  onlineCameras: number;
  offlineCameras: number;
  attentionNeeded: number;
  uptimePercentage: number;
  cameras: CameraDiagnosticItem[];
}

export interface ShiftReportData {
  shiftName: string;
  shiftTiming: string;
  commander: string;
  activeOfficers: number;
  totalIncidents: number;
  resolvedIncidents: number;
  pendingIncidents: number;
  criticalIncidents: number;
  avgResponseTime: string;
  importantNotes: string[];
  checklist: { id: string; item: string; completed: boolean }[];
}

export interface GeneratedReportItem {
  id: string;
  reportNumber: string;
  name: string;
  type: ReportType;
  generatedAt: string; // ISO string
  period: string;
  status: 'Ready' | 'Exported' | 'Generating';
  station: string;
  division: string;
  author: string;
  dataSnapshot?: {
    summaryKPIs: ReportSummaryKPIs;
    incidentCount: number;
    dateRangeLabel: string;
  };
}

export interface GenerateReportFormState {
  reportType: ReportType;
  dateRange: ReportDateRange;
  customStartDate?: string;
  customEndDate?: string;
  station: string;
  division: string;
  includeIncidentBreakdown: boolean;
  includeCameraHealth: boolean;
  includeCrowdAnalytics: boolean;
  includeShiftNotes: boolean;
}
