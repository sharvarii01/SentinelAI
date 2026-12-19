import { Router } from 'express';
import { timelineController } from '../controllers/timeline.controller';

const router = Router();

router.get('/timeline', timelineController.getTimeline);
router.get('/timeline/date/:date', timelineController.getTimeline);
router.get('/timeline/date/:date/hour/:hour', timelineController.getTimeline);
router.get('/timeline/month/:month', timelineController.getMonthStats);

export default router;
