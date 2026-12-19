import type { Request, Response } from 'express';
import { alertService } from '../services/alert.service';

export class AlertController {
  public getAlerts = async (req: Request, res: Response): Promise<Response> => {
    try {
      const alerts = await alertService.getAlerts({
        search: req.query.search as string,
        severity: req.query.severity as string,
        status: req.query.status as string,
        category: req.query.category as string,
        cameraId: req.query.cameraId as string,
        minConfidence: req.query.minConfidence ? Number(req.query.minConfidence) : undefined,
      });
      return res.json(alerts);
    } catch (err: any) {
      return res.status(500).json({ error: 'Failed fetching alerts', message: err.message });
    }
  };

  public getAlertById = async (req: Request, res: Response): Promise<Response> => {
    try {
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const alert = await alertService.getAlertById(id);
      if (!alert) {
        return res.status(404).json({ error: 'Alert not found' });
      }
      return res.json(alert);
    } catch (err: any) {
      return res.status(500).json({ error: 'Failed fetching alert', message: err.message });
    }
  };

  public updateStatus = async (req: Request, res: Response): Promise<Response> => {
    try {
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const { status } = req.body;
      const updated = await alertService.updateAlertStatus(id, status);
      return res.json(updated);
    } catch (err: any) {
      return res.status(500).json({ error: 'Failed updating alert status', message: err.message });
    }
  };

  public assignOfficer = async (req: Request, res: Response): Promise<Response> => {
    try {
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const { officerName } = req.body;
      if (!officerName) {
        return res.status(400).json({ error: 'Officer name is required' });
      }
      const updated = await alertService.assignOfficer(id, officerName);
      return res.json(updated);
    } catch (err: any) {
      return res.status(500).json({ error: 'Failed assigning officer', message: err.message });
    }
  };
}

export const alertController = new AlertController();
