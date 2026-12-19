import { Router } from 'express';
import { aiInternalController } from '../controllers/ai.internal.controller';

const router = Router();

router.post('/internal/ai/events', aiInternalController.handleEvent);
router.post('/internal/ai/telemetry', aiInternalController.handleTelemetry);
router.post('/internal/ai/camera-status', aiInternalController.handleCameraStatus);

export default router;
