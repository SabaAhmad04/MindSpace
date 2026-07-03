import Goal from '../models/Goal.js';
import { createNotification } from '../utils/notification.js';

export const getGoals = async (req, res, next) => {
  try {
    const { status, category } = req.query;
    const query = { userId: req.user._id };
    if (status) query.status = status;
    if (category) query.category = category;

    const goals = await Goal.find(query).sort({ createdAt: -1 });

    res.json({ success: true, data: goals });
  } catch (error) {
    next(error);
  }
};

export const createGoal = async (req, res, next) => {
  try {
    const goal = await Goal.create({
      userId: req.user._id,
      ...req.body,
    });

    createNotification(req.user._id, {
      title: 'Goal Created',
      description: `You created a new goal: "${req.body.title}".`,
      type: 'goal',
      link: '/analytics',
    }).catch(() => {});

    res.status(201).json({ success: true, data: goal });
  } catch (error) {
    next(error);
  }
};

export const updateGoal = async (req, res, next) => {
  try {
    const goal = await Goal.findOne({ _id: req.params.id, userId: req.user._id });
    if (!goal) {
      return res.status(404).json({ success: false, message: 'Goal not found' });
    }

    const updates = req.body;
    if (updates.currentValue !== undefined && updates.currentValue >= goal.targetValue && goal.status === 'active') {
      updates.status = 'completed';
      updates.completedAt = new Date();

      createNotification(req.user._id, {
        title: 'Goal Completed!',
        description: `Congratulations! You completed "${goal.title}".`,
        type: 'goal',
        link: '/analytics',
      }).catch(() => {});
    }

    Object.assign(goal, updates);
    await goal.save();

    res.json({ success: true, data: goal });
  } catch (error) {
    next(error);
  }
};

export const deleteGoal = async (req, res, next) => {
  try {
    const goal = await Goal.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    if (!goal) {
      return res.status(404).json({ success: false, message: 'Goal not found' });
    }
    res.json({ success: true, message: 'Goal deleted' });
  } catch (error) {
    next(error);
  }
};

export const getGoalStats = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const [total, active, completed, monthlyCompleted] = await Promise.all([
      Goal.countDocuments({ userId }),
      Goal.countDocuments({ userId, status: 'active' }),
      Goal.countDocuments({ userId, status: 'completed' }),
      Goal.countDocuments({ userId, status: 'completed', completedAt: { $gte: monthStart } }),
    ]);

    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

    res.json({
      success: true,
      data: { total, active, completed, monthlyCompleted, completionRate },
    });
  } catch (error) {
    next(error);
  }
};
