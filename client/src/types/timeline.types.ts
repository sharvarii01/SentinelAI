export type IncidentSeverity = 'Critical' | 'High' | 'Warning' | 'Medium' | 'Low' | 'Info';
export type IncidentStatus = 'Active' | 'Investigating' | 'Resolved';

export interface TimelineEvent {
  id: string;
  time: string; // HH:mm:ss or formatted time string
  description: string;
  actor?: string;
  type?: 'detection' | 'alert' | 'notification' | 'acknowledgement' | 'dispatch' | 'resolution';
}

export type IncidentCategory = 'Intrusion' | 'Abandoned Object' | 'Overcrowding' | 'Loitering' | 'Unauthorized Access' | 'Perimeter Breach' | 'Safety Breach' | 'Panic & Stampede Surge' | 'Track Intrusion' | 'Perimeter Cut' | 'Luggage Scanner Jam' | 'Unattended Object';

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

export interface IncidentAlert {
  id: string; // e.g. "ALT-8924"
  incidentId: string; // e.g. "INC-2026-0814"
  eventTitle: string; // e.g. "Track Intrusion Detected"
  category: IncidentCategory;
  severity: IncidentSeverity;
  status: IncidentStatus;
  detectionTime: string; // ISO string
  duration: string; // e.g. "04m 18s"
  
  confidence: number; // percentage (e.g. 98.6)
  detectionType: string; // e.g. "Thermal Intrusion Vector"
  detectionSource: string; // e.g. "SentinelAI Neural Edge Node 4"
  cameraName: string; // e.g. "CAM-12"
  cameraCode: string; // e.g. "CAM-12"
  location: string; // e.g. "South Yard Signal Post 4"
  zone: string; // e.g. "Track Perimeter"
  
  cameraStatus: 'Online' | 'Offline' | 'Recording';
  fps: number;
  resolution: string;
  streamStatus: string;
  
  assignedOfficer?: string;
  officerStatus?: string; // e.g. "On Scene", "En Route", "Assigned", "Available"
  dispatchTime?: string;
  arrivalTime?: string;
  responseDuration?: string;
  
  timelineEvents: TimelineEvent[];
  
  resolutionStatus?: 'Resolved' | 'False Positive' | 'Escalated to RPF' | 'Cleared';
  actionTaken?: string;
  resolutionNote?: string;
  resolvedBy?: string;
  resolutionTime?: string;
}

export interface DayAlertSummary {
  date: string; // YYYY-MM-DD
  totalCount: number;
  criticalCount: number;
  warningCount: number;
  infoCount: number;
  activeCount: number;
  resolvedCount: number;
}

export interface TimelineFilterOptions {
  searchQuery: string;
  severity: string; // 'all' | 'Critical' | 'Warning' | 'Info'
  status: string; // 'all' | 'Active' | 'Investigating' | 'Resolved'
  camera: string; // 'all' | cameraCode
  eventType: string; // 'all' | category
}
