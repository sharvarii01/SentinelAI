import express from 'express';
import { SystemController } from '../controllers/system.controller';

const systemController = new SystemController();
const router = express.Router();

router.get('/system/telemetry', systemController.getTelemetry);
router.get('/system/status', systemController.getTelemetry);
router.get('/system/health', systemController.getHealth);
router.get('/health', systemController.getHealth);

export default router;
