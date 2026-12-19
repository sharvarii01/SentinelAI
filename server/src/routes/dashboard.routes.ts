import { Router } from 'express';
import { dashboardController } from '../controllers/dashboard.controller';
import { crowdController } from '../controllers/crowd.controller';
import { alertController } from '../controllers/alert.controller';
import { cameraController } from '../controllers/camera.controller';
import { timelineController } from '../controllers/timeline.controller';

const router = Router();

router.get('/summary', dashboardController.getSummary);
router.get('/crowd', crowdController.getSummary);
router.get('/alerts', alertController.getAlerts);
router.get('/cameras', cameraController.getCameras);
router.get('/timeline', timelineController.getTimeline);

export default router;
