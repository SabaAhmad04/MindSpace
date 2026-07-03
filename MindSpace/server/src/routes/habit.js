import express from 'express';
import {
  getHabits,
  createHabit,
  getHabitStreaks,
  getHabitAnalytics,
} from '../controllers/habitController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { habitSchema } from '../utils/validators.js';

const router = express.Router();

router.use(protect);

router.get('/streaks', getHabitStreaks);
router.get('/analytics', getHabitAnalytics);
router.get('/', getHabits);
router.post('/', validate(habitSchema), createHabit);

export default router;
