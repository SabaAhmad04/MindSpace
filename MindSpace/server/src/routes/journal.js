import express from 'express';
import {
  getJournals,
  getJournal,
  createJournal,
  updateJournal,
  deleteJournal,
  analyzeJournal,
} from '../controllers/journalController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { journalSchema } from '../utils/validators.js';

const router = express.Router();

router.use(protect);

router.get('/', getJournals);
router.get('/:id', getJournal);
router.post('/', validate(journalSchema), createJournal);
router.put('/:id', validate(journalSchema), updateJournal);
router.delete('/:id', deleteJournal);
router.post('/:id/analyze', analyzeJournal);

export default router;
