import { generateAIResponse } from '../config/ai.js';
import Journal from '../models/Journal.js';
import Mood from '../models/Mood.js';
import Habit from '../models/Habit.js';
import Chat from '../models/Chat.js';
import Report from '../models/Report.js';
import Notification from '../models/Notification.js';

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const buildFuzzyPattern = (term) => {
  const escaped = escapeRegex(term);
  return escaped.split('').join('.*?');
};

const parseSearchIntent = (query) => {
  const lower = query.toLowerCase().trim();

  const categoryHints = [];
  if (/journal|diary|entry|entries|wrote|write|written/.test(lower)) categoryHints.push('journal');
  if (/mood|emotion|feeling|happy|sad|angry|calm|anxious|tired|excited/.test(lower)) categoryHints.push('mood');
  if (/habit|exercise|water|sleep|meditation|reading|study|streak/.test(lower)) categoryHints.push('habit');
  if (/chat|conversation|convo|ai chat|asked|talked/.test(lower)) categoryHints.push('chat');
  if (/report|weekly|summary|review/.test(lower)) categoryHints.push('report');
  if (/notification|notif|alert/.test(lower)) categoryHints.push('notification');

  const moodHints = [];
  const moodMatch = lower.match(/\b(happy|sad|angry|calm|anxious|tired|neutral|excited|stressed|anxiety)\b/g);
  if (moodMatch) moodHints.push(...moodMatch);

  const dateHints = extractDateHints(lower);

  return { categoryHints, moodHints, dateHints, lower };
};

const extractDateHints = (query) => {
  const now = new Date();
  const hints = {};

  if (/today/.test(query)) {
    const start = new Date(now);
    start.setHours(0, 0, 0, 0);
    hints.start = start;
    hints.end = new Date(now);
    hints.end.setHours(23, 59, 59, 999);
  } else if (/yesterday/.test(query)) {
    const start = new Date(now);
    start.setDate(start.getDate() - 1);
    start.setHours(0, 0, 0, 0);
    const end = new Date(now);
    end.setDate(end.getDate() - 1);
    end.setHours(23, 59, 59, 999);
    hints.start = start;
    hints.end = end;
  } else if (/last\s*week|past\s*week/.test(query)) {
    const start = new Date(now);
    start.setDate(start.getDate() - 7);
    start.setHours(0, 0, 0, 0);
    hints.start = start;
    hints.end = new Date(now);
  } else if (/last\s*month|past\s*month/.test(query)) {
    const start = new Date(now);
    start.setMonth(start.getMonth() - 1);
    start.setHours(0, 0, 0, 0);
    hints.start = start;
    hints.end = new Date(now);
  } else if (/last\s*3\s*months|past\s*3\s*months|last\s*quarter/.test(query)) {
    const start = new Date(now);
    start.setMonth(start.getMonth() - 3);
    start.setHours(0, 0, 0, 0);
    hints.start = start;
    hints.end = new Date(now);
  } else if (/this\s*week/.test(query)) {
    const start = new Date(now);
    const day = start.getDay();
    start.setDate(start.getDate() - day + (day === 0 ? -6 : 1));
    start.setHours(0, 0, 0, 0);
    hints.start = start;
    hints.end = new Date(now);
  } else if (/this\s*month/.test(query)) {
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    hints.start = start;
    hints.end = new Date(now);
  }

  const monthMatch = query.match(/\b(january|february|march|april|may|june|july|august|september|october|november|december)\b/);
  if (monthMatch) {
    const monthNames = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
    const monthIndex = monthNames.indexOf(monthMatch[1]);
    const year = now.getFullYear();
    const start = new Date(year, monthIndex, 1);
    const end = new Date(year, monthIndex + 1, 0, 23, 59, 59, 999);
    if (start > now) {
      start.setFullYear(year - 1);
      end.setFullYear(year - 1);
    }
    hints.start = start;
    hints.end = end;
  }

  return hints;
};

const buildSearchTerms = (query) => {
  const stopWords = new Set([
    'show', 'me', 'my', 'the', 'a', 'an', 'and', 'or', 'is', 'was', 'were',
    'what', 'when', 'where', 'how', 'who', 'which', 'all', 'about', 'related',
    'to', 'from', 'in', 'on', 'at', 'for', 'of', 'with', 'by', 'entries',
    'entry', 'journals', 'journal', 'find', 'search', 'look', 'get', 'give',
    'display', 'list', 'can', 'you', 'i', 'do', 'does', 'did', 'has', 'have',
    'had', 'been', 'being', 'that', 'this', 'these', 'those', 'it', 'its',
    'are', 'am', 'be', 'been', 'being', 'have', 'has', 'had', 'do', 'does',
    'did', 'will', 'would', 'could', 'should', 'may', 'might', 'shall', 'can',
    'need', 'dare', 'ought', 'used', 'to', 'of', 'in', 'for', 'on', 'with',
    'at', 'by', 'from', 'as', 'into', 'through', 'during', 'before', 'after',
    'above', 'below', 'between', 'out', 'off', 'over', 'under', 'again',
    'further', 'then', 'once', 'here', 'there', 'when', 'where', 'why', 'how',
    'all', 'each', 'every', 'both', 'few', 'more', 'most', 'other', 'some',
    'such', 'no', 'nor', 'not', 'only', 'own', 'same', 'so', 'than', 'too',
    'very', 's', 't', 'just', 'don', 'now', 'd', 'll', 'm', 'o', 're', 've',
    'y', 'ain', 'aren', 'couldn', 'didn', 'doesn', 'hadn', 'hasn', 'haven',
    'isn', 'ma', 'mightn', 'mustn', 'needn', 'shan', 'shouldn', 'wasn', 'weren',
    'won', 'wouldn',
  ]);

  const words = query
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 1 && !stopWords.has(w));

  return [...new Set(words)];
};

const buildRegexQuery = (searchTerms) => {
  if (searchTerms.length === 0) return null;
  const pattern = searchTerms.map(buildFuzzyPattern).join('|');
  return new RegExp(pattern, 'i');
};

const searchJournals = async (userId, regexQuery, dateHints, limit) => {
  try {
    const query = { userId, isDeleted: false };
    if (dateHints.start && dateHints.end) {
      query.date = { $gte: dateHints.start, $lte: dateHints.end };
    }
    if (regexQuery) {
      query.$or = [
        { content: regexQuery },
        { title: regexQuery },
        { mood: regexQuery },
        { emotions: regexQuery },
        { tags: regexQuery },
      ];
    }
    const results = await Journal.find(query).sort({ date: -1 }).limit(limit);
    return results.map((j) => ({
      category: 'journal',
      id: j._id,
      title: j.title || 'Untitled Entry',
      excerpt: j.content.substring(0, 200),
      content: j.content,
      mood: j.mood,
      moodScore: j.moodScore,
      date: j.date,
      emotions: j.emotions,
      tags: j.tags,
      link: '/journal',
    }));
  } catch {
    return [];
  }
};

const searchMoods = async (userId, regexQuery, moodHints, dateHints, limit) => {
  try {
    const query = { userId };
    if (dateHints.start && dateHints.end) {
      query.date = { $gte: dateHints.start, $lte: dateHints.end };
    }
    if (moodHints.length > 0) {
      query.mood = { $in: moodHints };
    } else if (regexQuery) {
      query.$or = [
        { mood: regexQuery },
        { note: regexQuery },
        { emotions: regexQuery },
      ];
    }
    const results = await Mood.find(query).sort({ date: -1 }).limit(limit);
    return results.map((m) => ({
      category: 'mood',
      id: m._id,
      title: `${m.mood.charAt(0).toUpperCase() + m.mood.slice(1)} mood`,
      excerpt: m.note || `Mood: ${m.mood} (${m.score}/10)${m.emotions?.length ? ` — ${m.emotions.join(', ')}` : ''}`,
      mood: m.mood,
      moodScore: m.score,
      date: m.date,
      emotions: m.emotions,
      link: '/analytics',
    }));
  } catch {
    return [];
  }
};

const searchHabits = async (userId, regexQuery, dateHints, limit) => {
  try {
    const query = { userId };
    if (dateHints.start && dateHints.end) {
      query.date = { $gte: dateHints.start, $lte: dateHints.end };
    }
    if (regexQuery) {
      query.$or = [
        { type: regexQuery },
        { unit: regexQuery },
      ];
    }
    const results = await Habit.find(query).sort({ date: -1 }).limit(limit);
    return results.map((h) => ({
      category: 'habit',
      id: h._id,
      title: `${h.type.charAt(0).toUpperCase() + h.type.slice(1)} habit`,
      excerpt: `${h.type}: ${h.value}${h.unit ? ' ' + h.unit : ''}${h.streak ? ` (streak: ${h.streak})` : ''}`,
      date: h.date,
      link: '/habits',
    }));
  } catch {
    return [];
  }
};

const searchChats = async (userId, regexQuery, dateHints, limit) => {
  try {
    const query = { userId };
    if (dateHints.start && dateHints.end) {
      query.updatedAt = { $gte: dateHints.start, $lte: dateHints.end };
    }
    if (regexQuery) {
      query.$or = [
        { title: regexQuery },
        { 'messages.content': regexQuery },
      ];
    }
    const results = await Chat.find(query).sort({ updatedAt: -1 }).limit(limit);
    return results.map((c) => {
      const lastMsg = c.messages?.length > 0 ? c.messages[c.messages.length - 1] : null;
      return {
        category: 'chat',
        id: c._id,
        title: c.title || 'AI Conversation',
        excerpt: lastMsg ? lastMsg.content.substring(0, 200) : 'Empty conversation',
        date: c.updatedAt || c.createdAt,
        messageCount: c.messages?.length || 0,
        link: '/chat',
      };
    });
  } catch {
    return [];
  }
};

const searchReports = async (userId, regexQuery, dateHints, limit) => {
  try {
    const query = { userId };
    if (dateHints.start && dateHints.end) {
      query.weekStart = { $gte: dateHints.start };
      query.weekEnd = { $lte: dateHints.end };
    }
    const results = await Report.find(query).sort({ weekStart: -1 }).limit(limit);
    let filtered = results;
    if (regexQuery) {
      filtered = results.filter((r) => {
        const text = [
          r.summary?.moodSummary,
          r.summary?.rawReport,
          ...(r.summary?.suggestions || []),
        ]
          .filter(Boolean)
          .join(' ');
        return regexQuery.test(text);
      });
    }
    return filtered.map((r) => ({
      category: 'report',
      id: r._id,
      title: `Week of ${new Date(r.weekStart).toLocaleDateString()}`,
      excerpt: r.summary?.moodSummary || r.summary?.rawReport?.substring(0, 200) || 'Weekly report',
      date: r.weekStart,
      averageMoodScore: r.summary?.averageMoodScore,
      link: '/reports',
    }));
  } catch {
    return [];
  }
};

const searchNotifications = async (userId, regexQuery, dateHints, limit) => {
  try {
    const query = { userId };
    if (dateHints.start && dateHints.end) {
      query.createdAt = { $gte: dateHints.start, $lte: dateHints.end };
    }
    if (regexQuery) {
      query.$or = [
        { title: regexQuery },
        { description: regexQuery },
      ];
    }
    const results = await Notification.find(query).sort({ createdAt: -1 }).limit(limit);
    return results.map((n) => ({
      category: 'notification',
      id: n._id,
      title: n.title,
      excerpt: n.description,
      date: n.createdAt,
      type: n.type,
      link: n.link || '/dashboard',
    }));
  } catch {
    return [];
  }
};

const generateLocalInsight = (query, allResults) => {
  const parts = [];
  const categories = Object.entries(allResults).filter(([, items]) => items.length > 0);

  if (categories.length === 0) return null;

  parts.push(`You searched for "${query}" and found results across ${categories.length} category${categories.length > 1 ? 'ies' : 'y'}.`);

  for (const [cat, items] of categories) {
    const moods = items.filter((i) => i.mood).map((i) => i.mood);
    const moodSummary = moods.length ? ` (moods: ${[...new Set(moods)].join(', ')})` : '';
    parts.push(`${cat.charAt(0).toUpperCase() + cat.slice(1)}s: ${items.length} result${items.length > 1 ? 's' : ''}${moodSummary}.`);
  }

  const recentItems = categories
    .flatMap(([, items]) => items)
    .filter((i) => i.date)
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 3);

  if (recentItems.length > 0) {
    const dates = recentItems.map((i) => new Date(i.date).toLocaleDateString()).join(', ');
    parts.push(`Most recent entries from: ${dates}.`);
  }

  parts.push('Keep exploring your wellness data — patterns become clearer over time.');

  return parts.join(' ');
};

const generateAIInsight = async (userId, query, allResults) => {
  const totalResults = Object.values(allResults).reduce((sum, arr) => sum + arr.length, 0);
  if (totalResults === 0) return null;

  try {
    const summaryData = {};
    for (const [cat, items] of Object.entries(allResults)) {
      if (items.length > 0) {
        summaryData[cat] = items.slice(0, 5).map((item) => ({
          title: item.title,
          excerpt: item.excerpt?.substring(0, 100),
          date: item.date,
          mood: item.mood,
        }));
      }
    }

    const prompt = `The user searched for: "${query}"
Here are the search results across their wellness data:

${JSON.stringify(summaryData, null, 2)}

Total results found: ${totalResults}

Provide a brief, insightful summary (2-3 sentences) about what this search reveals about the user's wellness patterns. Be specific about dates, moods, and trends. Be encouraging and supportive. Do NOT provide medical advice. Return ONLY the summary text, no JSON formatting.`;

    const insight = await generateAIResponse(
      prompt,
      'You are a wellness data analyst for MindSpace AI. Provide brief, personalized insights based on search results. Be supportive and encouraging.'
    );

    return insight;
  } catch (error) {
    console.error('AI insight generation failed, using local insight:', error.message);
    return generateLocalInsight(query, allResults);
  }
};

const generateSuggestions = async (userId, partialQuery) => {
  const suggestions = [];
  const lower = partialQuery.toLowerCase();

  try {
    const recentJournals = await Journal.find({ userId, isDeleted: false })
      .sort({ date: -1 })
      .limit(50)
      .select('title content mood emotions tags date');

    const recentMoods = await Mood.find({ userId })
      .sort({ date: -1 })
      .limit(30)
      .select('mood emotions note date');

    const recentChats = await Chat.find({ userId })
      .sort({ updatedAt: -1 })
      .limit(20)
      .select('title messages updatedAt');

    const journalTerms = new Map();
    const moodTerms = new Map();
    const chatTerms = new Map();

    for (const j of recentJournals) {
      const words = (j.title + ' ' + j.content + ' ' + (j.emotions || []).join(' ')).toLowerCase().split(/\s+/);
      for (const w of words) {
        const clean = w.replace(/[^\w]/g, '');
        if (clean.length > 2) journalTerms.set(clean, (journalTerms.get(clean) || 0) + 1);
      }
      if (j.mood) moodTerms.set(j.mood, (moodTerms.get(j.mood) || 0) + 1);
    }

    for (const m of recentMoods) {
      if (m.mood) moodTerms.set(m.mood, (moodTerms.get(m.mood) || 0) + 1);
      for (const e of (m.emotions || [])) {
        const clean = e.toLowerCase().replace(/[^\w]/g, '');
        if (clean.length > 2) moodTerms.set(clean, (moodTerms.get(clean) || 0) + 1);
      }
    }

    for (const c of recentChats) {
      if (c.title) {
        const words = c.title.toLowerCase().split(/\s+/);
        for (const w of words) {
          const clean = w.replace(/[^\w]/g, '');
          if (clean.length > 2) chatTerms.set(clean, (chatTerms.get(clean) || 0) + 1);
        }
      }
    }

    const matchesJournal = [];
    for (const [term, count] of journalTerms) {
      if (term.includes(lower) || lower.includes(term)) {
        matchesJournal.push({ text: term, count });
      }
    }
    matchesJournal.sort((a, b) => b.count - a.count);

    const matchesMood = [];
    for (const [term, count] of moodTerms) {
      if (term.includes(lower) || lower.includes(term)) {
        matchesMood.push({ text: term, count });
      }
    }
    matchesMood.sort((a, b) => b.count - a.count);

    const matchesChat = [];
    for (const [term, count] of chatTerms) {
      if (term.includes(lower) || lower.includes(term)) {
        matchesChat.push({ text: term, count });
      }
    }
    matchesChat.sort((a, b) => b.count - a.count);

    for (const m of matchesJournal.slice(0, 3)) {
      suggestions.push({ text: m.text, type: 'journal', icon: 'journal' });
    }

    for (const m of matchesMood.slice(0, 3)) {
      suggestions.push({ text: `${m.text} moods`, type: 'mood', icon: 'mood' });
    }

    for (const m of matchesChat.slice(0, 2)) {
      suggestions.push({ text: `AI chats about ${m.text}`, type: 'chat', icon: 'chat' });
    }

    const moods = ['happy', 'sad', 'angry', 'calm', 'anxious', 'tired', 'neutral'];
    for (const mood of moods) {
      if (mood.includes(lower) || lower.includes(mood)) {
        suggestions.push({ text: `${mood} mood entries`, type: 'mood', icon: 'mood' });
      }
    }

    if (/goal|target/.test(lower)) {
      suggestions.push({ text: 'Show completed goals', type: 'goal', icon: 'goal' });
    }
    if (/habit|exercise|water|sleep/.test(lower)) {
      suggestions.push({ text: 'Show habits related to exercise', type: 'habit', icon: 'habit' });
    }
    if (/report|weekly/.test(lower)) {
      suggestions.push({ text: 'Show weekly reports', type: 'report', icon: 'report' });
    }

    const seen = new Set();
    const unique = suggestions.filter((s) => {
      const key = s.text.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    return unique.slice(0, 8);
  } catch (error) {
    console.error('Suggestion generation failed:', error.message);
    return [];
  }
};

export const universalSearch = async (userId, query, limit = 20) => {
  const { categoryHints, moodHints, dateHints } = parseSearchIntent(query);
  const searchTerms = buildSearchTerms(query);
  const regexQuery = buildRegexQuery(searchTerms);

  const shouldSearch = (category) => {
    if (categoryHints.length === 0) return true;
    return categoryHints.includes(category);
  };

  const journalResults = shouldSearch('journal')
    ? await searchJournals(userId, regexQuery, dateHints, limit)
    : [];

  const [moodResults, habitResults, chatResults, reportResults, notifResults] = await Promise.all([
    shouldSearch('mood') ? searchMoods(userId, regexQuery, moodHints, dateHints, limit) : Promise.resolve([]),
    shouldSearch('habit') ? searchHabits(userId, regexQuery, dateHints, limit) : Promise.resolve([]),
    shouldSearch('chat') ? searchChats(userId, regexQuery, dateHints, limit) : Promise.resolve([]),
    shouldSearch('report') ? searchReports(userId, regexQuery, dateHints, limit) : Promise.resolve([]),
    shouldSearch('notification') ? searchNotifications(userId, regexQuery, dateHints, limit) : Promise.resolve([]),
  ]);

  const allResults = {
    journal: journalResults,
    mood: moodResults,
    habit: habitResults,
    chat: chatResults,
    report: reportResults,
    notification: notifResults,
  };

  let aiInsight = null;
  const totalResults = Object.values(allResults).reduce((sum, arr) => sum + arr.length, 0);
  if (totalResults > 0) {
    aiInsight = await generateAIInsight(userId, query, allResults);
  }

  return {
    results: allResults,
    aiInsight,
    totalResults,
  };
};

export const getSearchSuggestions = async (userId, partialQuery) => {
  if (!partialQuery || partialQuery.length < 1) return [];
  return generateSuggestions(userId, partialQuery);
};
