import type { Request, Response } from 'express';
import { crowdService } from '../services/crowd.service';

export class CrowdController {
  public getSummary = async (_req: Request, res: Response): Promise<Response> => {
    try {
      const summary = await crowdService.getSummary();
      return res.json(summary);
    } catch (err: any) {
      return res.status(500).json({ error: 'Failed fetching crowd summary', message: err.message });
    }
  };
}

export const crowdController = new CrowdController();
