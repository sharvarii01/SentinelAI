import { incidentStore } from './incidentStore';
import type { DayAlertSummary, IncidentAlert, IncidentStatus } from '../types/timeline.types';

export const timelineService = {
  getMonthData: async (monthStr: string): Promise<{ alerts: IncidentAlert[]; summaries: Record<string, DayAlertSummary> }> => {
    // Return from synchronized incidentStore
    const alerts = incidentStore.getAllIncidents();
    const summaries = incidentStore.getMonthSummaries(monthStr);
    return { alerts, summaries };
  },

  getIncidentsForDate: async (date: Date | string): Promise<IncidentAlert[]> => {
    return incidentStore.getIncidentsForDate(date);
  },

  resolveIncident: async (
    id: string,
    data: {
      actionTaken: string;
      resolutionNotes: string;
      officer: string;
      resolutionStatus?: 'Resolved' | 'False Positive' | 'Escalated to RPF' | 'Cleared';
      resolutionTime?: string;
    }
  ): Promise<IncidentAlert | undefined> => {
    return incidentStore.resolveIncident(id, data);
  },

  updateStatus: async (
    id: string,
    status: IncidentStatus,
    officer?: string
  ): Promise<IncidentAlert | undefined> => {
    return incidentStore.updateIncidentStatus(id, status, officer);
  },

  getOverallKPIs: () => {
    return incidentStore.getOverallKPIs();
  },
};
