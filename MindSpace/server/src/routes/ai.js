import express from 'express';
import {
  analyzeEntry,
  chatWithAI,
  getSuggestions,
  generateWeeklyReportController,
} from '../controllers/aiController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { chatSchema } from '../utils/validators.js';

const router = express.Router();

router.use(protect);

router.post('/analyze', analyzeEntry);
router.post('/chat', validate(chatSchema), chatWithAI);
router.get('/suggestions', getSuggestions);
router.post('/report/weekly', generateWeeklyReportController);

export default router;
