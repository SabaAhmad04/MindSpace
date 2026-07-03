import mongoose from 'mongoose';

const predictionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    text: {
      type: String,
      required: true,
    },
    predictedEmotion: {
      type: String,
      required: true,
      enum: ['happy', 'sad', 'angry', 'fear', 'anxiety', 'neutral', 'excited', 'calm', 'tired'],
    },
    confidence: {
      type: Number,
      min: 0,
      max: 1,
      required: true,
    },
    source: {
      type: String,
      enum: ['journal', 'voice', 'chat'],
      default: 'journal',
    },
    journalId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Journal',
    },
  },
  { timestamps: true }
);

predictionSchema.index({ userId: 1, createdAt: -1 });

export default mongoose.model('Prediction', predictionSchema);
