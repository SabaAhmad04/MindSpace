import express from 'express';
import { getReports, getReport, downloadReportPDF } from '../controllers/reportController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.get('/', getReports);
router.get('/:id', getReport);
router.get('/:id/pdf', downloadReportPDF);

export default router;
