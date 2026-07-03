import mongoose from 'mongoose';

const reportSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    weekStart: {
      type: Date,
      required: true,
    },
    weekEnd: {
      type: Date,
      required: true,
    },
    summary: {
      moodSummary: String,
      emotionDistribution: mongoose.Schema.Types.Mixed,
      positiveDays: Number,
      stressfulDays: Number,
      averageMoodScore: Number,
      habitConsistency: mongoose.Schema.Types.Mixed,
      suggestions: [String],
      rawReport: String,
    },
    generatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

reportSchema.index({ userId: 1, weekStart: -1 });

export default mongoose.model('Report', reportSchema);
