import mongoose from 'mongoose';

const moodSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    mood: {
      type: String,
      enum: ['happy', 'calm', 'neutral', 'sad', 'angry', 'anxious', 'tired'],
      required: true,
    },
    score: {
      type: Number,
      min: 1,
      max: 10,
      required: true,
    },
    emotions: [
      {
        type: String,
        trim: true,
      },
    ],
    note: {
      type: String,
      default: '',
    },
    date: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

moodSchema.index({ userId: 1, date: -1 });
moodSchema.index({ userId: 1, date: 1 });

export default mongoose.model('Mood', moodSchema);
