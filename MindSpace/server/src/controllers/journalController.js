import Journal from '../models/Journal.js';
import Prediction from '../models/Prediction.js';
import { analyzeJournalEntry } from '../services/geminiService.js';
import { predictEmotion } from '../services/mlService.js';
import { createNotification } from '../utils/notification.js';

export const getJournals = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, mood, startDate, endDate, search } = req.query;
    const query = { userId: req.user._id, isDeleted: false };

    if (mood) query.mood = mood;
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }
    if (search) {
      query.$or = [
        { content: { $regex: search, $options: 'i' } },
        { title: { $regex: search, $options: 'i' } },
      ];
    }

    const journals = await Journal.find(query)
      .sort({ date: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Journal.countDocuments(query);

    res.json({
      success: true,
      data: journals,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getJournal = async (req, res, next) => {
  try {
    const journal = await Journal.findOne({
      _id: req.params.id,
      userId: req.user._id,
      isDeleted: false,
    });

    if (!journal) {
      return res.status(404).json({ success: false, message: 'Journal not found' });
    }

    res.json({ success: true, data: journal });
  } catch (error) {
    next(error);
  }
};

export const createJournal = async (req, res, next) => {
  try {
    const journal = await Journal.create({
      userId: req.user._id,
      ...req.body,
    });

    // Background tasks: ML prediction
    Promise.allSettled([
      (async () => {
        try {
          const mlResult = await predictEmotion(req.body.content);
          await Prediction.create({
            userId: req.user._id,
            text: req.body.content,
            predictedEmotion: mlResult.predictedEmotion,
            confidence: mlResult.confidence,
            source: 'journal',
            journalId: journal._id,
          });
        } catch (e) {
          console.error('ML prediction failed:', e.message);
        }
      })(),
    ]).catch(() => {});

    createNotification(req.user._id, {
      title: 'Journal Entry Created',
      description: `Your journal entry "${req.body.title || 'Untitled'}" has been saved.`,
      type: 'journal',
      link: '/journal',
    }).catch(() => {});

    (async () => {
      const count = await Journal.countDocuments({ userId: req.user._id, isDeleted: false });
      if (count === 1) {
        createNotification(req.user._id, {
          title: 'Achievement Unlocked!',
          description: 'You wrote your first journal entry. Keep going!',
          type: 'achievement',
          link: '/journal',
        }).catch(() => {});
      }
    })();

    res.status(201).json({ success: true, data: journal });
  } catch (error) {
    next(error);
  }
};

export const updateJournal = async (req, res, next) => {
  try {
    const journal = await Journal.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id, isDeleted: false },
      req.body,
      { new: true, runValidators: true }
    );

    if (!journal) {
      return res.status(404).json({ success: false, message: 'Journal not found' });
    }

    createNotification(req.user._id, {
      title: 'Journal Entry Updated',
      description: 'Your journal entry has been updated.',
      type: 'journal',
      link: '/journal',
    }).catch(() => {});

    res.json({ success: true, data: journal });
  } catch (error) {
    next(error);
  }
};

export const deleteJournal = async (req, res, next) => {
  try {
    const journal = await Journal.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { isDeleted: true },
      { new: true }
    );

    if (!journal) {
      return res.status(404).json({ success: false, message: 'Journal not found' });
    }

    createNotification(req.user._id, {
      title: 'Journal Entry Deleted',
      description: 'Your journal entry has been deleted.',
      type: 'journal',
    }).catch(() => {});

    res.json({ success: true, message: 'Journal deleted' });
  } catch (error) {
    next(error);
  }
};

export const analyzeJournal = async (req, res, next) => {
  try {
    const journal = await Journal.findOne({
      _id: req.params.id,
      userId: req.user._id,
      isDeleted: false,
    });

    if (!journal) {
      return res.status(404).json({ success: false, message: 'Journal not found' });
    }

    const analysis = await analyzeJournalEntry(journal.content, journal.mood, journal.moodScore);

    journal.aiAnalysis = analysis;
    await journal.save();

    createNotification(req.user._id, {
      title: 'AI Analysis Complete',
      description: 'Your journal entry has been analyzed by AI. Check out the insights!',
      type: 'ai',
      link: '/journal',
    }).catch(() => {});

    res.json({ success: true, data: { journal, analysis } });
  } catch (error) {
    next(error);
  }
};
