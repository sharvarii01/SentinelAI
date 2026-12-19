import { apiService } from './api';
import type { RecentAlert, AlertStatus, SeverityLevel, AlertCategory } from '../types/dashboard.types';

export class AlertService {
  async getAlerts(params?: any): Promise<RecentAlert[]> {
    const raw = await apiService.getAlerts(params);
    return raw.map((a: any) => ({
      id: a.id,
      alertCode: a.alertCode || a.id,
      timestamp: a.timestamp ? new Date(a.timestamp).toLocaleTimeString() : 'Just now',
      timeAgo: a.timeAgo || 'Just now',
      cameraCode: a.camera?.code || a.cameraId || 'CAM-01',
      cameraName: a.camera?.name || a.cameraId || 'CAM-01',
      location: a.camera?.location || 'Station Sector',
      event: a.eventTitle || a.event || 'Security Alert',
      category: (a.category || 'Intrusion') as AlertCategory,
      severity: (a.severity === 'CRITICAL' ? 'Critical' : a.severity === 'HIGH' ? 'High' : a.severity === 'MEDIUM' ? 'Medium' : a.severity === 'LOW' ? 'Low' : 'Medium') as SeverityLevel,
      status: (a.status === 'ACTIVE' ? 'Active' : a.status === 'INVESTIGATING' ? 'Investigating' : 'Resolved') as AlertStatus,
      confidence: a.confidence || 95,
      assignedOfficer: a.assignedOfficer,
    }));
  }

  async getAlertById(id: string): Promise<RecentAlert | null> {
    try {
      const a = await apiService.getAlertById(id);
      return {
        id: a.id,
        alertCode: a.alertCode || a.id,
        timestamp: a.timestamp ? new Date(a.timestamp).toLocaleTimeString() : 'Just now',
        timeAgo: 'Just now',
        cameraCode: a.camera?.code || a.cameraId || 'CAM-01',
        cameraName: a.camera?.name || a.cameraId || 'CAM-01',
        location: a.camera?.location || 'Station Sector',
        event: a.eventTitle || a.event,
        category: a.category as AlertCategory,
        severity: (a.severity === 'CRITICAL' ? 'Critical' : a.severity === 'HIGH' ? 'High' : a.severity === 'MEDIUM' ? 'Medium' : 'Low') as SeverityLevel,
        status: (a.status === 'ACTIVE' ? 'Active' : a.status === 'INVESTIGATING' ? 'Investigating' : 'Resolved') as AlertStatus,
        confidence: a.confidence,
        assignedOfficer: a.assignedOfficer,
      };
    } catch (err) {
      console.error('Failed to get alert by id:', err);
      return null;
    }
  }

  async updateAlertStatus(id: string, status: AlertStatus): Promise<RecentAlert | null> {
    const backendStatus = status === 'Active' ? 'ACTIVE' : status === 'Investigating' ? 'INVESTIGATING' : 'RESOLVED';
    const updated = await apiService.updateAlertStatus(id, backendStatus);
    return {
      id: updated.id,
      alertCode: updated.alertCode || updated.id,
      timestamp: new Date(updated.timestamp).toLocaleTimeString(),
      timeAgo: 'Just now',
      cameraCode: updated.camera?.code || updated.cameraId || 'CAM-01',
      cameraName: updated.camera?.name || updated.cameraId || 'CAM-01',
      location: updated.camera?.location || 'Station Sector',
      event: updated.eventTitle,
      category: updated.category as AlertCategory,
      severity: (updated.severity === 'CRITICAL' ? 'Critical' : updated.severity === 'HIGH' ? 'High' : 'Medium') as SeverityLevel,
      status,
      confidence: updated.confidence,
      assignedOfficer: updated.assignedOfficer,
    };
  }

  async acknowledgeAlert(id: string): Promise<RecentAlert | null> {
    const updated = await apiService.acknowledgeAlert(id);
    return {
      id: updated.id,
      alertCode: updated.alertCode || updated.id,
      timestamp: new Date(updated.timestamp).toLocaleTimeString(),
      timeAgo: 'Just now',
      cameraCode: updated.camera?.code || updated.cameraId || 'CAM-01',
      cameraName: updated.camera?.name || updated.cameraId || 'CAM-01',
      location: updated.camera?.location || 'Station Sector',
      event: updated.eventTitle,
      category: updated.category as AlertCategory,
      severity: (updated.severity === 'CRITICAL' ? 'Critical' : updated.severity === 'HIGH' ? 'High' : 'Medium') as SeverityLevel,
      status: 'Investigating',
      confidence: updated.confidence,
      assignedOfficer: updated.assignedOfficer,
    };
  }

  async assignOfficer(id: string, officerName: string): Promise<RecentAlert | null> {
    const updated = await apiService.assignAlertOfficer(id, officerName);
    return {
      id: updated.id,
      alertCode: updated.alertCode || updated.id,
      timestamp: new Date(updated.timestamp).toLocaleTimeString(),
      timeAgo: 'Just now',
      cameraCode: updated.camera?.code || updated.cameraId || 'CAM-01',
      cameraName: updated.camera?.name || updated.cameraId || 'CAM-01',
      location: updated.camera?.location || 'Station Sector',
      event: updated.eventTitle,
      category: updated.category as AlertCategory,
      severity: (updated.severity === 'CRITICAL' ? 'Critical' : updated.severity === 'HIGH' ? 'High' : 'Medium') as SeverityLevel,
      status: (updated.status === 'ACTIVE' ? 'Active' : updated.status === 'INVESTIGATING' ? 'Investigating' : 'Resolved') as AlertStatus,
      confidence: updated.confidence,
      assignedOfficer: officerName,
    };
  }
}

export const alertService = new AlertService();
