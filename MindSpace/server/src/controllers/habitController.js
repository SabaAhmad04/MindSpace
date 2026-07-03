import Habit from '../models/Habit.js';
import { getDateRange, calculateStreak } from '../utils/helpers.js';
import { createNotification } from '../utils/notification.js';

export const getHabits = async (req, res, next) => {
  try {
    const { date, type } = req.query;
    const query = { userId: req.user._id };

    if (type) query.type = type;

    if (date) {
      const d = new Date(date);
      const start = new Date(d);
      start.setHours(0, 0, 0, 0);
      const end = new Date(d);
      end.setHours(23, 59, 59, 999);
      query.date = { $gte: start, $lte: end };
    }

    const habits = await Habit.find(query).sort({ date: -1 });

    res.json({ success: true, data: habits });
  } catch (error) {
    next(error);
  }
};

export const createHabit = async (req, res, next) => {
  try {
    const habit = await Habit.create({
      userId: req.user._id,
      ...req.body,
    });

    createNotification(req.user._id, {
      title: 'Habit Logged',
      description: `You logged "${req.body.type}" with a value of ${req.body.value}.`,
      type: 'habit',
      link: '/habits',
    }).catch(() => {});

    res.status(201).json({ success: true, data: habit });
  } catch (error) {
    next(error);
  }
};

export const getHabitStreaks = async (req, res, next) => {
  try {
    const { type } = req.query;
    const query = { userId: req.user._id };
    if (type) query.type = type;

    const habits = await Habit.find(query).sort({ date: -1 });

    const streaks = {};
    const habitTypes = type ? [type] : ['water', 'sleep', 'exercise', 'meditation', 'reading', 'study'];

    habitTypes.forEach((habitType) => {
      const typeHabits = habits.filter((h) => h.type === habitType);
      const dates = [...new Set(typeHabits.map((h) => h.date.toISOString().split('T')[0]))];
      streaks[habitType] = calculateStreak(dates);
    });

    res.json({ success: true, data: streaks });
  } catch (error) {
    next(error);
  }
};

export const getHabitAnalytics = async (req, res, next) => {
  try {
    const { period = 7 } = req.query;
    const { start, end } = getDateRange(parseInt(period));

    const habits = await Habit.find({
      userId: req.user._id,
      date: { $gte: start, $lte: end },
    });

    const analytics = {};
    const habitTypes = ['water', 'sleep', 'exercise', 'meditation', 'reading', 'study'];

    habitTypes.forEach((type) => {
      const typeHabits = habits.filter((h) => h.type === type);
      const totalDays = parseInt(period);
      const completedDays = new Set(typeHabits.map((h) => h.date.toISOString().split('T')[0])).size;

      analytics[type] = {
        completionRate: Math.round((completedDays / totalDays) * 100),
        totalEntries: typeHabits.length,
        averageValue: typeHabits.length
          ? typeHabits.reduce((sum, h) => sum + h.value, 0) / typeHabits.length
          : 0,
      };
    });

    res.json({ success: true, data: analytics });
  } catch (error) {
    next(error);
  }
};
