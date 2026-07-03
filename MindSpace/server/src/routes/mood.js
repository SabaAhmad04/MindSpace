import express from 'express';
import {
  getMoods,
  createMood,
  getMoodHeatmap,
  getMoodAnalytics,
  getTodayMood,
} from '../controllers/moodController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { moodSchema } from '../utils/validators.js';

const router = express.Router();

router.use(protect);

router.get('/today', getTodayMood);
router.get('/heatmap', getMoodHeatmap);
router.get('/analytics', getMoodAnalytics);
router.get('/', getMoods);
router.post('/', validate(moodSchema), createMood);

export default router;
