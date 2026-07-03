import express from 'express';
import { searchAll, searchSuggestions } from '../controllers/searchController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.post('/', searchAll);
router.get('/suggestions', searchSuggestions);

export default router;
