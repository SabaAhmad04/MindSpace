import mongoose from 'mongoose';

const aiAnalysisSchema = new mongoose.Schema({
  summary: String,
  positiveObservations: [String],
  negativeObservations: [String],
  stressIndicators: [String],
  productivityObservations: [String],
  gratitudeSuggestions: [String],
  reflectionQuestions: [String],
  selfCareIdeas: [String],
  analyzedAt: { type: Date, default: Date.now },
});

const journalSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    content: {
      type: String,
      required: [true, 'Journal content is required'],
      minlength: 1,
    },
    title: {
      type: String,
      default: '',
      trim: true,
    },
    mood: {
      type: String,
      enum: ['happy', 'calm', 'neutral', 'sad', 'angry', 'anxious', 'tired'],
      required: true,
    },
    moodScore: {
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
    aiAnalysis: aiAnalysisSchema,
    voiceNoteId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'VoiceNote',
    },
    tags: [
      {
        type: String,
        trim: true,
      },
    ],
    date: {
      type: Date,
      default: Date.now,
      index: true,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

journalSchema.index({ userId: 1, date: -1 });
journalSchema.index({ userId: 1, mood: 1 });
journalSchema.index({ content: 'text', title: 'text' });

export default mongoose.model('Journal', journalSchema);
