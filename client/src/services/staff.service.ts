import { apiService } from './api';

export interface StaffMember {
  id: string;
  name: string;
  role: string;
  unit: string;
  status: string;
  assignedZone: string;
  shiftId: string;
}

export interface ShiftInfo {
  id: string;
  name: string;
  timing: string;
  commander: string;
  status: string;
}

export class StaffService {
  async getStaff(): Promise<StaffMember[]> {
    try {
      const data = await apiService.getStaff();
      return data;
    } catch (err) {
      console.warn('Failed to fetch staff from backend:', err);
      return [];
    }
  }

  async getShifts(): Promise<ShiftInfo[]> {
    try {
      const data = await apiService.getShifts();
      return data;
    } catch (err) {
      console.warn('Failed to fetch shifts from backend:', err);
      return [];
    }
  }

  async getCurrentShift(): Promise<ShiftInfo | null> {
    try {
      const data = await apiService.getCurrentShift();
      return data;
    } catch (err) {
      console.warn('Failed to fetch current shift from backend:', err);
      return null;
    }
  }
}

export const staffService = new StaffService();
