import { configureStore } from '@reduxjs/toolkit';
import authSlice from './slices/authSlice';
import journalSlice from './slices/journalSlice';
import moodSlice from './slices/moodSlice';
import habitSlice from './slices/habitSlice';
import aiSlice from './slices/aiSlice';
import analyticsSlice from './slices/analyticsSlice';
import notificationSlice from './slices/notificationSlice';

export const store = configureStore({
  reducer: {
    auth: authSlice,
    journal: journalSlice,
    mood: moodSlice,
    habit: habitSlice,
    ai: aiSlice,
    analytics: analyticsSlice,
    notifications: notificationSlice,
  },
});
