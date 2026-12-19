import type { Request, Response } from 'express';
import { timelineService } from '../services/timeline.service';

export class TimelineController {
  public getTimeline = async (req: Request, res: Response): Promise<Response> => {
    try {
      const dateParam = Array.isArray(req.params.date) ? req.params.date[0] : req.params.date;
      const hourParam = Array.isArray(req.params.hour) ? req.params.hour[0] : req.params.hour;

      const events = await timelineService.getTimelineEvents({
        date: dateParam || (req.query.date as string),
        hour: hourParam || (req.query.hour as string),
        type: req.query.type as string,
        cameraId: req.query.cameraId as string,
      });
      return res.json(events);
    } catch (err: any) {
      return res.status(500).json({ error: 'Failed fetching timeline events', message: err.message });
    }
  };

  public getMonthStats = async (req: Request, res: Response): Promise<Response> => {
    try {
      const monthParam = Array.isArray(req.params.month) ? req.params.month[0] : req.params.month;
      const stats = await timelineService.getMonthlyStats(monthParam);
      return res.json(stats);
    } catch (err: any) {
      return res.status(500).json({ error: 'Failed fetching monthly timeline stats', message: err.message });
    }
  };
}

export const timelineController = new TimelineController();
