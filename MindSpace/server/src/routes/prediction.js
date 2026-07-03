import express from 'express';
import { predictTextEmotion, getPredictions } from '../controllers/predictionController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.post('/', predictTextEmotion);
router.get('/', getPredictions);

export default router;
