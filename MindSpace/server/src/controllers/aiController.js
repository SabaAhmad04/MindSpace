import Journal from '../models/Journal.js';
import Mood from '../models/Mood.js';
import Habit from '../models/Habit.js';
import Chat from '../models/Chat.js';
import Report from '../models/Report.js';
import { analyzeJournalEntry, generateWellnessSuggestions, generateWeeklyReport } from '../services/geminiService.js';
import { chatWithRAG } from '../services/ragService.js';
import { getWeekRange } from '../utils/helpers.js';
import { createNotification } from '../utils/notification.js';

export const analyzeEntry = async (req, res, next) => {
  try {
    const { journalId } = req.body;

    let journal;
    if (journalId) {
      journal = await Journal.findOne({ _id: journalId, userId: req.user._id, isDeleted: false });
    } else {
      const { content, mood, moodScore } = req.body;
      if (!content || !mood || !moodScore) {
        return res.status(400).json({ success: false, message: 'Provide journalId or content, mood, moodScore' });
      }
      journal = { content, mood, moodScore };
    }

    if (!journal) {
      return res.status(404).json({ success: false, message: 'Journal not found' });
    }

    const analysis = await analyzeJournalEntry(journal.content, journal.mood, journal.moodScore);

    if (journal._id) {
      journal.aiAnalysis = analysis;
      await journal.save();
    }

    createNotification(req.user._id, {
      title: 'AI Analysis Complete',
      description: 'Your journal entry has been analyzed by AI.',
      type: 'ai',
      link: '/journal',
    }).catch(() => {});

    res.json({ success: true, data: analysis });
  } catch (error) {
    next(error);
  }
};

export const chatWithAI = async (req, res, next) => {
  try {
    const { message, chatId } = req.body;

    let chat;
    if (chatId) {
      chat = await Chat.findOne({ _id: chatId, userId: req.user._id });
    }

    if (!chat) {
      chat = await Chat.create({
        userId: req.user._id,
        title: message.substring(0, 50),
        messages: [],
      });
    }

    const chatHistory = chat.messages.slice(-10).map((m) => ({
      role: m.role,
      content: m.content,
    }));

    const { response, contextEntries } = await chatWithRAG(req.user._id, message, chatHistory);

    chat.messages.push({ role: 'user', content: message });
    chat.messages.push({
      role: 'assistant',
      content: response,
      contextEntries,
    });

    if (chat.messages.length === 2) {
      chat.title = message.substring(0, 50);
    }

    await chat.save();

    createNotification(req.user._id, {
      title: 'AI Chat Completed',
      description: 'Your conversation with the AI wellness assistant has been saved.',
      type: 'ai',
      link: '/chat',
    }).catch(() => {});

    res.json({
      success: true,
      data: {
        chatId: chat._id,
        response,
        contextEntries,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getSuggestions = async (req, res, next) => {
  try {
    const { weekStart, weekEnd } = getWeekRange();

    const recentMoods = await Mood.find({
      userId: req.user._id,
      date: { $gte: weekStart, $lte: weekEnd },
    }).sort({ date: 1 });

    const recentJournals = await Journal.find({
      userId: req.user._id,
      isDeleted: false,
      date: { $gte: weekStart, $lte: weekEnd },
    }).sort({ date: 1 });

    const habits = await Habit.find({
      userId: req.user._id,
      date: { $gte: weekStart, $lte: weekEnd },
    });

    let suggestions;
    try {
      suggestions = await generateWellnessSuggestions(recentMoods, recentJournals, habits);
    } catch (aiError) {
      console.error('AI suggestions generation failed, using fallback:', aiError.message);
      suggestions = {
        sleep: [
          'Try to maintain a consistent sleep schedule, even on weekends.',
          'Avoid screens at least 30 minutes before bedtime.',
        ],
        exercise: [
          'A 15-minute walk can boost your mood and energy.',
          'Try stretching exercises to release tension.',
        ],
        meditation: [
          'Start with 5 minutes of guided meditation each morning.',
          'Practice mindful breathing before bed.',
        ],
        breathing: [
          'Try the 4-7-8 technique: inhale for 4s, hold for 7s, exhale for 8s.',
          'Take 3 deep breaths whenever you feel stressed.',
        ],
        studyLifeBalance: [
          'Take a 5-minute break every 45 minutes of focused work.',
          'Set clear boundaries between work/study time and personal time.',
        ],
        dailyAffirmation: 'I am capable of creating balance and peace in my life, one small step at a time.',
      };
    }

    createNotification(req.user._id, {
      title: 'AI Suggestions Ready',
      description: 'New personalized wellness suggestions have been generated for you.',
      type: 'ai',
      link: '/dashboard',
    }).catch(() => {});

    res.json({ success: true, data: suggestions });
  } catch (error) {
    next(error);
  }
};

export const generateWeeklyReportController = async (req, res, next) => {
  try {
    const { weekStart: ws, weekEnd: we } = getWeekRange();
    const weekStart = req.body.weekStart ? new Date(req.body.weekStart) : ws;
    const weekEnd = req.body.weekEnd ? new Date(req.body.weekEnd) : we;

    const moodData = await Mood.find({
      userId: req.user._id,
      date: { $gte: weekStart, $lte: weekEnd },
    });

    const journalData = await Journal.find({
      userId: req.user._id,
      isDeleted: false,
      date: { $gte: weekStart, $lte: weekEnd },
    });

    const habitData = await Habit.find({
      userId: req.user._id,
      date: { $gte: weekStart, $lte: weekEnd },
    });

    const reportData = await generateWeeklyReport(moodData, journalData, habitData);

    const report = await Report.create({
      userId: req.user._id,
      weekStart,
      weekEnd,
      summary: reportData,
    });

    createNotification(req.user._id, {
      title: 'Weekly Report Generated',
      description: `Your wellness report for the week of ${new Date(weekStart).toLocaleDateString()} has been generated.`,
      type: 'report',
      link: '/reports',
    }).catch(() => {});

    res.json({ success: true, data: report });
  } catch (error) {
    next(error);
  }
};
