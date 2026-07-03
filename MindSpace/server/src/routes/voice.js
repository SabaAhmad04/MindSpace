import express from 'express';
import { uploadVoice, getVoices, transcribeVoice } from '../controllers/voiceController.js';
import { protect } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

router.use(protect);

router.post('/upload', upload.single('audio'), uploadVoice);
router.get('/', getVoices);
router.post('/:id/transcribe', transcribeVoice);

export default router;
