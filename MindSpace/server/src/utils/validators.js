import Joi from 'joi';

export const signupSchema = Joi.object({
  name: Joi.string().min(2).max(50).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).max(128).required(),
});

export const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

export const verifyOTPSchema = Joi.object({
  email: Joi.string().email().required(),
  otp: Joi.string().length(6).required(),
});

export const resendOTPSchema = Joi.object({
  email: Joi.string().email().required(),
});

export const forgotPasswordSchema = Joi.object({
  email: Joi.string().email().required(),
});

export const resetPasswordSchema = Joi.object({
  email: Joi.string().email().required(),
  otp: Joi.string().length(6).required(),
  password: Joi.string().min(6).max(128).required(),
});

export const googleAuthSchema = Joi.object({
  credential: Joi.string().required(),
});

export const journalSchema = Joi.object({
  content: Joi.string().min(1).max(10000).required(),
  title: Joi.string().max(200).allow('', null),
  mood: Joi.string()
    .valid('happy', 'calm', 'neutral', 'sad', 'angry', 'anxious', 'tired')
    .required(),
  moodScore: Joi.number().min(1).max(10).required(),
  emotions: Joi.array().items(Joi.string().max(50)).max(10),
  tags: Joi.array().items(Joi.string().max(50)).max(10),
  date: Joi.date().iso(),
});

export const moodSchema = Joi.object({
  mood: Joi.string()
    .valid('happy', 'calm', 'neutral', 'sad', 'angry', 'anxious', 'tired')
    .required(),
  score: Joi.number().min(1).max(10).required(),
  emotions: Joi.array().items(Joi.string().max(50)).max(10),
  note: Joi.string().max(500).allow('', null),
  date: Joi.date().iso(),
});

export const habitSchema = Joi.object({
  type: Joi.string()
    .valid('water', 'sleep', 'exercise', 'meditation', 'reading', 'study')
    .required(),
  value: Joi.number().min(0).required(),
  unit: Joi.string().max(20).allow('', null),
  date: Joi.date().iso(),
});

export const chatSchema = Joi.object({
  message: Joi.string().min(1).max(2000).required(),
  chatId: Joi.string().allow(null),
});

export const searchSchema = Joi.object({
  query: Joi.string().min(1).max(500).required(),
  limit: Joi.number().min(1).max(50).default(20),
});
