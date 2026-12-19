import { Router } from 'express';
import { alertController } from '../controllers/alert.controller';

const router = Router();

router.get('/alerts', alertController.getAlerts);
router.get('/alerts/:id', alertController.getAlertById);
router.patch('/alerts/:id/status', alertController.updateStatus);
router.patch('/alerts/:id/acknowledge', (req, res) => {
  req.body.status = 'Acknowledged';
  return alertController.updateStatus(req, res);
});
router.patch('/alerts/:id/assign', alertController.assignOfficer);

export default router;
