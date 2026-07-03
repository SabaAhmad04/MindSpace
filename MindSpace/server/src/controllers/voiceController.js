import VoiceNote from '../models/VoiceNote.js';
import configureCloudinary from '../config/cloudinary.js';
import { spawn } from 'child_process';

const cloudinary = configureCloudinary();

export const uploadVoice = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No audio file provided' });
    }

    const result = await cloudinary.uploader.upload(req.file.path, {
      resource_type: 'video',
      folder: 'mindspace/voice',
    });

    const voiceNote = await VoiceNote.create({
      userId: req.user._id,
      audioUrl: result.secure_url,
      duration: req.body.duration || 0,
      status: 'uploaded',
    });

    res.status(201).json({ success: true, data: voiceNote });
  } catch (error) {
    next(error);
  }
};

export const getVoices = async (req, res, next) => {
  try {
    const voices = await VoiceNote.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50);

    res.json({ success: true, data: voices });
  } catch (error) {
    next(error);
  }
};

export const transcribeVoice = async (req, res, next) => {
  try {
    const voiceNote = await VoiceNote.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!voiceNote) {
      return res.status(404).json({ success: false, message: 'Voice note not found' });
    }

    voiceNote.status = 'transcribing';
    await voiceNote.save();

    try {
      const { default: OpenAI } = await import('openai');
      const openai = new OpenAI({ apiKey: process.env.WHISPER_API_KEY });

      const response = await openai.audio.transcriptions.create({
        file: voiceNote.audioUrl,
        model: 'whisper-1',
      });

      voiceNote.transcription = response.text;
      voiceNote.status = 'completed';
    } catch {
      voiceNote.status = 'failed';
    }

    await voiceNote.save();

    res.json({ success: true, data: voiceNote });
  } catch (error) {
    next(error);
  }
};
