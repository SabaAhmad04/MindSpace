import express from 'express';
import {
  getWeeklyAnalytics,
  getMonthlyAnalytics,
  getEmotionAnalytics,
  getFrequencyAnalytics,
  getDashboard,
} from '../controllers/analyticsController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.get('/dashboard', getDashboard);
router.get('/weekly', getWeeklyAnalytics);
router.get('/monthly', getMonthlyAnalytics);
router.get('/emotions', getEmotionAnalytics);
router.get('/frequency', getFrequencyAnalytics);

export default router;
