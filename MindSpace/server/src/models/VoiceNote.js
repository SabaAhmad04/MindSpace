import mongoose from 'mongoose';

const voiceNoteSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    audioUrl: {
      type: String,
      required: true,
    },
    transcription: {
      type: String,
      default: '',
    },
    duration: {
      type: Number,
      default: 0,
    },
    journalId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Journal',
    },
    status: {
      type: String,
      enum: ['uploaded', 'transcribing', 'completed', 'failed'],
      default: 'uploaded',
    },
  },
  { timestamps: true }
);

export default mongoose.model('VoiceNote', voiceNoteSchema);
