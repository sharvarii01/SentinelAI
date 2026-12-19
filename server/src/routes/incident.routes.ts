import { Router } from 'express';
import { incidentController } from '../controllers/incident.controller';

const router = Router();

router.get('/incidents', incidentController.getIncidents);
router.get('/incidents/:id', incidentController.getIncidentById);
router.post('/incidents/:id/resolve', incidentController.resolveIncident);

export default router;
