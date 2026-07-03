import mongoose from 'mongoose';

const habitSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    type: {
      type: String,
      enum: ['water', 'sleep', 'exercise', 'meditation', 'reading', 'study'],
      required: true,
    },
    value: {
      type: Number,
      required: true,
      min: 0,
    },
    unit: {
      type: String,
      default: '',
    },
    date: {
      type: Date,
      default: Date.now,
    },
    streak: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

habitSchema.index({ userId: 1, type: 1, date: -1 });

export default mongoose.model('Habit', habitSchema);
