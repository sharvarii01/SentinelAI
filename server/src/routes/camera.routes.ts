import { Router } from 'express';
import { cameraController } from '../controllers/camera.controller';

const router = Router();

router.get('/cameras', cameraController.getCameras);
router.get('/cameras/:id', cameraController.getCameraById);
router.get('/cameras/:id/health', cameraController.getCameraHealth);
router.get('/cameras/:id/stream', cameraController.streamCamera);
router.post('/cameras', cameraController.createCamera);
router.put('/cameras/:id', cameraController.updateCamera);
router.delete('/cameras/:id', cameraController.deleteCamera);
router.post('/cameras/:id/start', cameraController.startCamera);
router.post('/cameras/:id/stop', cameraController.stopCamera);

export default router;
