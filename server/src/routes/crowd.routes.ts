import { Router } from 'express';
import { crowdController } from '../controllers/crowd.controller';

const router = Router();

router.get('/crowd/summary', crowdController.getSummary);

export default router;
