import { apiService } from './api';
import type { IncidentAlert, DayAlertSummary } from '../types/timeline.types';

export class TimelineService {
  async getTimeline(month?: string): Promise<{ incidents: IncidentAlert[]; monthSummaries: Record<string, DayAlertSummary> }> {
    try {
      const data = await apiService.getTimeline(month);
      return data;
    } catch (err) {
      console.error('Failed fetching timeline:', err);
      return { incidents: [], monthSummaries: {} };
    }
  }

  async getTimelineByDate(date: string): Promise<IncidentAlert[]> {
    try {
      const data = await apiService.getTimelineByDate(date);
      return data;
    } catch (err) {
      console.error('Failed fetching timeline by date:', err);
      return [];
    }
  }

  async getMonthStats(month: string): Promise<Record<string, DayAlertSummary>> {
    try {
      const data = await apiService.getTimelineMonthStats(month);
      return data;
    } catch (err) {
      console.error('Failed fetching month stats:', err);
      return {};
    }
  }
}

export const timelineService = new TimelineService();
