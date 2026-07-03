import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import path from 'path';
import { fileURLToPath } from 'url';

import connectDB from './config/db.js';
import { errorHandler } from './middleware/errorHandler.js';
import { initCronJobs } from './utils/cron.js';
import { verifySMTP } from './config/nodemailer.js';

import authRoutes from './routes/auth.js';
import journalRoutes from './routes/journal.js';
import moodRoutes from './routes/mood.js';
import voiceRoutes from './routes/voice.js';
import aiRoutes from './routes/ai.js';
import habitRoutes from './routes/habit.js';
import analyticsRoutes from './routes/analytics.js';
import reportRoutes from './routes/report.js';
import searchRoutes from './routes/search.js';
import predictionRoutes from './routes/prediction.js';
import notificationRoutes from './routes/notification.js';
import goalRoutes from './routes/goal.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '..', '.env') });

const app = express();

// Security
app.use(helmet());
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 200,
    message: { success: false, message: 'Too many requests, please try again later' },
  })
);

// CORS
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Static files
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/journals', journalRoutes);
app.use('/api/moods', moodRoutes);
app.use('/api/voice', voiceRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/habits', habitRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/predictions', predictionRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/goals', goalRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'MindSpace AI server running', timestamp: new Date() });
});

// Error handler
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();
    initCronJobs();

    // Verify SMTP connection on startup
    console.log('[STARTUP] Verifying SMTP connection...');
    const smtpOk = await verifySMTP();
    if (!smtpOk) {
      console.error('[STARTUP] ⚠️ SMTP verification failed. Email sending will not work.');
      console.error('[STARTUP] Check your SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS in .env');
    }

    // Ensure uploads directory exists
    const fs = await import('fs');
    const uploadsDir = path.join(__dirname, '..', 'uploads');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }

    console.log("process.env.PORT =", process.env.PORT);

    app.listen(PORT, () => {
      console.log(`MindSpace AI server running on port ${PORT}`);
      console.log(`[STARTUP] Client URL: ${process.env.CLIENT_URL}`);
      console.log(`[STARTUP] Server env: ${process.env.NODE_ENV}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
