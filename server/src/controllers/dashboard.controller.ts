import type { Request, Response } from 'express';
import { dashboardService } from '../services/dashboard.service';

export class DashboardController {
  public getSummary = async (_req: Request, res: Response): Promise<Response> => {
    try {
      const summary = await dashboardService.getSummary();
      return res.json(summary);
    } catch (err: any) {
      return res.status(500).json({ error: 'Failed getting dashboard summary', message: err.message });
    }
  };
}

export const dashboardController = new DashboardController();
