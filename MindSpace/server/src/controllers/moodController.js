import Mood from '../models/Mood.js';
import Journal from '../models/Journal.js';
import { getDateRange } from '../utils/helpers.js';
import { createNotification } from '../utils/notification.js';

export const getMoods = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, startDate, endDate } = req.query;
    const query = { userId: req.user._id };

    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    const moods = await Mood.find(query)
      .sort({ date: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Mood.countDocuments(query);

    res.json({
      success: true,
      data: moods,
      pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
};

export const getTodayMood = async (req, res, next) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const mood = await Mood.findOne({
      userId: req.user._id,
      date: { $gte: today, $lt: tomorrow },
    }).sort({ createdAt: -1 });

    res.json({ success: true, data: mood });
  } catch (error) {
    next(error);
  }
};

export const createMood = async (req, res, next) => {
  try {
    const mood = await Mood.create({
      userId: req.user._id,
      ...req.body,
    });

    createNotification(req.user._id, {
      title: 'Mood Logged',
      description: `You logged your mood as "${req.body.mood}" with a score of ${req.body.score}/10.`,
      type: 'mood',
      link: '/analytics',
    }).catch(() => {});

    res.status(201).json({ success: true, data: mood });
  } catch (error) {
    next(error);
  }
};

export const getMoodHeatmap = async (req, res, next) => {
  try {
    const { year = new Date().getFullYear() } = req.query;
    const startOfYear = new Date(year, 0, 1);
    const endOfYear = new Date(year, 11, 31, 23, 59, 59, 999);

    const moods = await Mood.find({
      userId: req.user._id,
      date: { $gte: startOfYear, $lte: endOfYear },
    }).select('date score mood');

    const heatmap = {};
    moods.forEach((m) => {
      const dateStr = m.date.toISOString().split('T')[0];
      if (!heatmap[dateStr]) {
        heatmap[dateStr] = { scores: [], count: 0 };
      }
      heatmap[dateStr].scores.push(m.score);
      heatmap[dateStr].count++;
    });

    const result = {};
    Object.entries(heatmap).forEach(([date, data]) => {
      result[date] = {
        averageScore: data.scores.reduce((a, b) => a + b, 0) / data.scores.length,
        count: data.count,
      };
    });

    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

export const getMoodAnalytics = async (req, res, next) => {
  try {
    const { period = 'weekly' } = req.query;
    const days = period === 'monthly' ? 30 : 7;
    const { start, end } = getDateRange(days);

    const moods = await Mood.find({
      userId: req.user._id,
      date: { $gte: start, $lte: end },
    }).sort({ date: 1 });

    const moodCounts = {};
    moods.forEach((m) => {
      moodCounts[m.mood] = (moodCounts[m.mood] || 0) + 1;
    });

    const dailyMoods = {};
    moods.forEach((m) => {
      const day = m.date.toISOString().split('T')[0];
      if (!dailyMoods[day]) dailyMoods[day] = [];
      dailyMoods[day].push(m.score);
    });

    const trend = Object.entries(dailyMoods).map(([date, scores]) => ({
      date,
      averageScore: scores.reduce((a, b) => a + b, 0) / scores.length,
    }));

    res.json({
      success: true,
      data: { moodCounts, trend, totalEntries: moods.length },
    });
  } catch (error) {
    next(error);
  }
};
