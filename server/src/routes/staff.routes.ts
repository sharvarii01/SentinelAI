import { Router } from 'express';
import { staffController } from '../controllers/staff.controller';

const router = Router();

router.get('/staff', staffController.getStaff);
router.get('/shifts', staffController.getShifts);
router.get('/shifts/current', staffController.getCurrentShift);

export default router;
