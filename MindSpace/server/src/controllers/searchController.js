import { universalSearch, getSearchSuggestions } from '../services/searchService.js';

const emptySearchResponse = {
  results: { journal: [], mood: [], habit: [], chat: [], report: [], notification: [] },
  aiInsight: null,
  totalResults: 0,
};

export const searchAll = async (req, res, next) => {
  try {
    const { query, limit = 20 } = req.body;

    if (!query || query.trim().length === 0) {
      return res.status(400).json({ success: false, message: 'Search query is required' });
    }

    const results = await universalSearch(req.user._id, query.trim(), parseInt(limit));

    const safeResults = {
      results: {
        journal: Array.isArray(results.results?.journal) ? results.results.journal : [],
        mood: Array.isArray(results.results?.mood) ? results.results.mood : [],
        habit: Array.isArray(results.results?.habit) ? results.results.habit : [],
        chat: Array.isArray(results.results?.chat) ? results.results.chat : [],
        report: Array.isArray(results.results?.report) ? results.results.report : [],
        notification: Array.isArray(results.results?.notification) ? results.results.notification : [],
      },
      aiInsight: results.aiInsight || null,
      totalResults: typeof results.totalResults === 'number' ? results.totalResults : 0,
    };

    res.json({ success: true, data: safeResults });
  } catch (error) {
    console.error('Search error:', error.message);
    res.json({ success: true, data: emptySearchResponse });
  }
};

export const searchSuggestions = async (req, res, next) => {
  try {
    const { q = '' } = req.query;

    const suggestions = await getSearchSuggestions(req.user._id, q.trim());

    res.json({ success: true, data: Array.isArray(suggestions) ? suggestions : [] });
  } catch (error) {
    console.error('Suggestions error:', error.message);
    res.json({ success: true, data: [] });
  }
};
