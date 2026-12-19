export type SeverityLevel = 'Critical' | 'High' | 'Medium' | 'Low';

export type AlertStatus = 'Active' | 'Investigating' | 'Resolved';

export type CameraStatus = 'Online' | 'Offline' | 'Recording';

export type ConnectionStatus = 'Stable' | 'Degraded' | 'Offline';

export type AlertCategory =
  | 'Overcrowding'
  | 'Intrusion'
  | 'Abandoned Object'
  | 'Loitering'
  | 'Unauthorized Access';

export interface RailwayStatus {
  stationName: string;
  stationCode: string;
  division?: string;
  zone?: string;
  socStatus: 'NORMAL' | 'ELEVATED' | 'HIGH_ALERT';
  currentShift: string;
  shiftCommander: string;
  activeOfficers: number;
  securityLevel: string;
  weather: string;
  lastSystemSync: string;
  totalCameras: number;
  onlineCameras: number;
  activeCameras?: number;
  activeAlerts?: number;
}

export interface KPIMetric {
  id: string;
  title: string;
  value: number | string;
  formattedValue?: string;
  change: number;
  trend: 'up' | 'down' | 'neutral';
  trendLabel: string;
  iconName: 'Camera' | 'Video' | 'Users' | 'Bell' | 'AlertTriangle' | 'ShieldCheck' | 'Activity';
  statusColor: 'blue' | 'emerald' | 'amber' | 'rose' | 'purple' | 'slate';
  description?: string;
}

export interface LiveCamera {
  id: string;
  code: string;
  name: string;
  location: string;
  zone: 'Platform' | 'Concourse' | 'Track Perimeter' | 'Waiting Hall' | 'Ticketing' | 'Yard';
  status: CameraStatus;
  fps: number;
  resolution: string;
  latency: number;
  peopleCount: number;
  activeAlertsCount: number;
  aiModel: string;
  lastEvent?: string;
  thumbnailPlaceholderColor?: string;
}

export interface CrowdAnalyticsPoint {
  time: string;
  peopleCount: number;
  platform1: number;
  platform2: number;
  concourse: number;
  waitingHall: number;
  threshold: number;
}

export interface AlertDistributionItem {
  category: AlertCategory;
  count: number;
  percentage: number;
  color: string;
  criticalCount: number;
}

export interface DetectionBox {
  id: string;
  label: string;
  confidence: number;
  bbox: [number, number, number, number]; // [x%, y%, width%, height%]
  bboxModal?: [number, number, number, number];
  rawBbox?: [number, number, number, number];
  color: string;
}

export interface CameraAnalyticsData {
  dailyDetections: number;
  threatIncidentsCount: number;
  uptimePercentage: number;
  avgCrowdDensity: string;
}

export interface CameraFeed {
  id: string;
  code?: string;
  name: string;
  location?: string;
  zone?: string;
  status: string;
  streamUrl: string;
  lastUpdated: string;
  resolution?: string;
  fps?: number;
  crowdCount?: number;
  peopleCount?: number;
  objectCount?: number;
  backpackCount?: number;
  handbagCount?: number;
  suitcaseCount?: number;
  aiModel?: string;
  recording?: boolean;
  video?: string;
  videoFile?: string;
  processingStartedAt?: string | null;
  lastTelemetryAt?: string | null;
  healthPercentage?: number;
  storageStatus?: 'Normal' | 'Warning' | 'Full';
  maintenanceStatus?: 'Optimal' | 'Scheduled' | 'Requires Attention';
  analytics?: CameraAnalyticsData;
  detections?: DetectionBox[];
}

export interface CameraAlert {
  id: string;
  type: 'Camera Offline' | 'Camera Restored';
  cameraId: string;
  cameraName: string;
  severity: 'Critical' | 'High' | 'Medium' | 'Low';
  timestamp: string;
  message: string;
  status: 'Active' | 'Resolved';
}

export interface RecentAlert {
  id: string;
  alertCode: string;
  timestamp: string;
  timeAgo: string;
  cameraCode: string;
  cameraName: string;
  location: string;
  event: string;
  category: AlertCategory;
  severity: SeverityLevel;
  status: AlertStatus;
  confidence: number;
  assignedOfficer?: string;
}

export interface TimelineIncident {
  id: string;
  incidentCode: string;
  title: string;
  description: string;
  timestamp: string;
  timeAgo: string;
  cameraCode: string;
  location: string;
  severity: SeverityLevel;
  aiDetectionType: string;
  confidence: number;
  status: 'Dispatched' | 'Acknowledged' | 'Resolved' | 'Escalated';
}

export interface CameraHealth {
  id: string;
  cameraCode: string;
  name: string;
  location: string;
  healthPercentage: number;
  fps: number;
  latencyMs: number;
  connectionStatus: ConnectionStatus;
  streamProtocol: string;
  uptime: string;
  bitrate: string;
}

export interface SystemPerformance {
  cpu: {
    usagePercent: number;
    cores: number;
    model: string;
    temperature: number;
  };
  memory: {
    usedGb: number;
    totalGb: number;
    usagePercent: number;
    type: string;
  };
  storage: {
    usedTb: number;
    totalTb: number;
    usagePercent: number;
    poolType: string;
  };
  gpu: {
    name: string;
    vramUsedGb: number;
    vramTotalGb: number;
    loadPercent: number;
    tempC: number;
  };
  inference: {
    avgLatencyMs: number;
    p99LatencyMs: number;
    framesProcessedSec: number;
    activeModels: number;
  };
}

export interface DashboardSummary {
  railwayStatus: RailwayStatus;
  kpiCards: KPIMetric[];
  liveCameras: LiveCamera[];
  crowdAnalytics: CrowdAnalyticsPoint[];
  alertDistribution: AlertDistributionItem[];
  recentAlerts: RecentAlert[];
  timelineIncidents: TimelineIncident[];
  cameraHealthList: CameraHealth[];
  systemPerformance: SystemPerformance;
}
