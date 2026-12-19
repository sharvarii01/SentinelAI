import { Router } from 'express';
import { reportController } from '../controllers/report.controller';

const router = Router();

router.get('/reports', reportController.getReports);
router.get('/reports/export/csv', reportController.exportCSV);
router.get('/reports/:id', reportController.getReportById);
router.post('/reports/generate', reportController.generateReport);
router.get('/reports/:id/export', reportController.exportReport);

export default router;
