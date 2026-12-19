export type CameraStatus = 'Online' | 'Offline';

export type CameraAlertType = 'Camera Offline' | 'Camera Restored';
export type CameraAlertSeverity = 'Critical' | 'High' | 'Medium' | 'Low';
export type CameraAlertState = 'Active' | 'Resolved';

export interface CameraInfo {
  id: string;
  name: string;
  location?: string;
  status: CameraStatus;
  streamUrl: string;
  lastUpdated: string;
  fileName: string;
}

export interface CameraAlert {
  id: string;
  type: CameraAlertType;
  cameraId: string;
  cameraName: string;
  severity: CameraAlertSeverity;
  timestamp: string;
  message: string;
  status: CameraAlertState;
}
