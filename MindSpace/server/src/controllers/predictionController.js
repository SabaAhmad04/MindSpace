import Prediction from '../models/Prediction.js';
import { predictEmotion } from '../services/mlService.js';

export const predictTextEmotion = async (req, res, next) => {
  try {
    const { text } = req.body;

    if (!text) {
      return res.status(400).json({ success: false, message: 'Text is required' });
    }

    const result = await predictEmotion(text);

    const prediction = await Prediction.create({
      userId: req.user._id,
      text,
      predictedEmotion: result.predictedEmotion,
      confidence: result.confidence,
      source: 'journal',
    });

    res.json({ success: true, data: prediction });
  } catch (error) {
    next(error);
  }
};

export const getPredictions = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;

    const predictions = await Prediction.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Prediction.countDocuments({ userId: req.user._id });

    res.json({
      success: true,
      data: predictions,
      pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
};
