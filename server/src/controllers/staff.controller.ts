import type { Request, Response } from 'express';
import { staffService } from '../services/staff.service';

export class StaffController {
  public getStaff = async (_req: Request, res: Response): Promise<Response> => {
    try {
      const staff = await staffService.getAllStaff();
      return res.json(staff);
    } catch (err: any) {
      return res.status(500).json({ error: 'Failed fetching staff members', message: err.message });
    }
  };

  public getShifts = async (_req: Request, res: Response): Promise<Response> => {
    try {
      const shifts = await staffService.getShifts();
      return res.json(shifts);
    } catch (err: any) {
      return res.status(500).json({ error: 'Failed fetching shifts', message: err.message });
    }
  };

  public getCurrentShift = async (_req: Request, res: Response): Promise<Response> => {
    try {
      const current = await staffService.getCurrentShift();
      return res.json(current);
    } catch (err: any) {
      return res.status(500).json({ error: 'Failed fetching current shift', message: err.message });
    }
  };
}

export const staffController = new StaffController();
