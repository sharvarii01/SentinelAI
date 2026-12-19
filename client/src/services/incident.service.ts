import { apiService } from './api';
import type { IncidentAlert } from '../types/timeline.types';

export class IncidentService {
  async getIncidents(params?: any): Promise<IncidentAlert[]> {
    const raw = await apiService.getIncidents(params);
    return raw.map((inc: any) => ({
      id: inc.id,
      incidentId: inc.incidentCode || inc.id,
      eventTitle: inc.eventTitle,
      category: (inc.category || 'Intrusion') as any,
      severity: (inc.severity === 'CRITICAL' ? 'Critical' : inc.severity === 'HIGH' ? 'High' : inc.severity === 'WARNING' ? 'Warning' : inc.severity === 'INFO' ? 'Info' : 'Low') as any,
      status: (inc.status === 'ACTIVE' ? 'Active' : inc.status === 'INVESTIGATING' ? 'Investigating' : 'Resolved') as any,
      detectionTime: inc.detectionTime || new Date().toISOString(),
      duration: inc.duration || '02m 14s',
      confidence: inc.confidence ?? 95,
      detectionType: inc.detectionType || 'AI Vision Inference',
      detectionSource: inc.detectionSource || 'SentinelAI Edge YOLOv8',
      cameraName: inc.camera?.name || inc.cameraId || 'CAM-01',
      cameraCode: inc.camera?.code || inc.cameraId || 'CAM-01',
      location: inc.camera?.location || 'Station Sector',
      zone: inc.camera?.zone || 'Platform',
      cameraStatus: (inc.camera?.status === 'ONLINE' ? 'Online' : 'Recording') as any,
      fps: inc.camera?.fps ?? 30,
      resolution: inc.camera?.resolution || '1080p Full HD',
      streamStatus: `Live (${inc.camera?.latency || 16}ms latency)`,
      assignedOfficer: inc.assignedOfficer || 'QRT Dispatch Pending',
      officerStatus: inc.officerStatus || 'En Route',
      dispatchTime: inc.dispatchTime,
      arrivalTime: inc.arrivalTime,
      resolutionStatus: inc.resolutionStatus,
      actionTaken: inc.actionTaken,
      resolutionNote: inc.resolutionNote,
      resolvedBy: inc.resolvedBy,
      resolutionTime: inc.resolutionTime,
      timelineEvents: Array.isArray(inc.timelineEvents) && inc.timelineEvents.length > 0 ? inc.timelineEvents.map((e: any) => ({
        id: e.id,
        time: e.time || '12:00:00',
        description: e.description,
        actor: e.actor,
        type: e.type as any,
      })) : [
        { id: `e-${inc.id}`, time: new Date(inc.detectionTime || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }), description: `${inc.eventTitle || 'Incident'} detected with ${inc.confidence || 95}% confidence`, type: 'detection' }
      ],
    }));
  }

  async getIncidentById(id: string): Promise<IncidentAlert | null> {
    try {
      const inc = await apiService.getIncidentById(id);
      return {
        id: inc.id,
        incidentId: inc.incidentCode || inc.id,
        eventTitle: inc.eventTitle,
        category: (inc.category || 'Intrusion') as any,
        severity: (inc.severity === 'CRITICAL' ? 'Critical' : inc.severity === 'HIGH' ? 'High' : inc.severity === 'WARNING' ? 'Warning' : inc.severity === 'INFO' ? 'Info' : 'Low') as any,
        status: (inc.status === 'ACTIVE' ? 'Active' : inc.status === 'INVESTIGATING' ? 'Investigating' : 'Resolved') as any,
        detectionTime: inc.detectionTime || new Date().toISOString(),
        duration: inc.duration || '02m 14s',
        confidence: inc.confidence ?? 95,
        detectionType: inc.detectionType || 'AI Vision Inference',
        detectionSource: inc.detectionSource || 'SentinelAI Edge YOLOv8',
        cameraName: inc.camera?.name || inc.cameraId || 'CAM-01',
        cameraCode: inc.camera?.code || inc.cameraId || 'CAM-01',
        location: inc.camera?.location || 'Station Sector',
        zone: inc.camera?.zone || 'Platform',
        cameraStatus: (inc.camera?.status === 'ONLINE' ? 'Online' : 'Recording') as any,
        fps: inc.camera?.fps ?? 30,
        resolution: inc.camera?.resolution || '1080p Full HD',
        streamStatus: `Live (${inc.camera?.latency || 16}ms latency)`,
        assignedOfficer: inc.assignedOfficer || 'QRT Dispatch Pending',
        officerStatus: inc.officerStatus || 'En Route',
        dispatchTime: inc.dispatchTime,
        arrivalTime: inc.arrivalTime,
        resolutionStatus: inc.resolutionStatus,
        actionTaken: inc.actionTaken,
        resolutionNote: inc.resolutionNote,
        resolvedBy: inc.resolvedBy,
        resolutionTime: inc.resolutionTime,
        timelineEvents: Array.isArray(inc.timelineEvents) && inc.timelineEvents.length > 0 ? inc.timelineEvents.map((e: any) => ({
          id: e.id,
          time: e.time || '12:00:00',
          description: e.description,
          actor: e.actor,
          type: e.type as any,
        })) : [
          { id: `e-${inc.id}`, time: new Date(inc.detectionTime || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }), description: `${inc.eventTitle || 'Incident'} detected with ${inc.confidence || 95}% confidence`, type: 'detection' }
        ],
      };
    } catch (err) {
      console.error('Failed to fetch incident by id:', err);
      return null;
    }
  }

  async resolveIncident(id: string, data: { actionTaken: string; resolutionNotes?: string; officer: string; resolutionStatus?: string; resolutionTime?: string }) {
    return apiService.resolveIncident(id, data);
  }

  async updateIncidentStatus(id: string, status: string, assignedOfficer?: string) {
    return apiService.updateIncidentStatus(id, status, assignedOfficer);
  }
}

export const incidentService = new IncidentService();
