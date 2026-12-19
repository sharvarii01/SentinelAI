import type { Request, Response } from 'express';
import { incidentService } from '../services/incident.service';

export class IncidentController {
  public getIncidents = async (req: Request, res: Response): Promise<Response> => {
    try {
      const incidents = await incidentService.getAllIncidents({
        status: req.query.status as string,
        severity: req.query.severity as string,
        category: req.query.category as string,
        cameraId: req.query.cameraId as string,
      });
      return res.json(incidents);
    } catch (err: any) {
      return res.status(500).json({ error: 'Failed fetching incidents', message: err.message });
    }
  };

  public getIncidentById = async (req: Request, res: Response): Promise<Response> => {
    try {
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const incident = await incidentService.getIncidentById(id);
      if (!incident) {
        return res.status(404).json({ error: 'Incident not found' });
      }
      return res.json(incident);
    } catch (err: any) {
      return res.status(500).json({ error: 'Failed fetching incident', message: err.message });
    }
  };

  public resolveIncident = async (req: Request, res: Response): Promise<Response> => {
    try {
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const { actionTaken, resolutionNote, resolvedBy, resolutionStatus } = req.body;
      if (!actionTaken || !resolutionNote) {
        return res.status(400).json({ error: 'actionTaken and resolutionNote are required' });
      }

      const resolved = await incidentService.resolveIncident(id, {
        actionTaken,
        resolutionNote,
        resolvedBy,
        resolutionStatus,
      });
      return res.json(resolved);
    } catch (err: any) {
      return res.status(500).json({ error: 'Failed resolving incident', message: err.message });
    }
  };
}

export const incidentController = new IncidentController();
