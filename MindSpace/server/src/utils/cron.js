import cron from 'node-cron';
import User from '../models/User.js';
import Mood from '../models/Mood.js';
import Journal from '../models/Journal.js';
import { sendEmail } from './email.js';

export const initCronJobs = () => {
  // Daily journal reminder at 9 PM
  cron.schedule('0 21 * * *', async () => {
    try {
      const users = await User.find({ 'preferences.notifications': true });
      for (const user of users) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const hasEntry = await Journal.findOne({
          userId: user._id,
          date: { $gte: today },
          isDeleted: false,
        });
        if (!hasEntry) {
          await sendEmail({
            to: user.email,
            subject: 'MindSpace AI - Time to Journal',
            html: `<p>Hi ${user.name},</p><p>You haven't written your journal entry today. Take a few minutes to reflect on your day!</p>`,
          });
        }
      }
    } catch (error) {
      console.error('Journal reminder cron error:', error.message);
    }
  });

  // Weekly report generation on Sundays at 8 PM
  cron.schedule('0 20 * * 0', async () => {
    try {
      const users = await User.find({ 'preferences.notifications': true });
      for (const user of users) {
        await sendEmail({
          to: user.email,
          subject: 'MindSpace AI - Your Weekly Report is Ready',
          html: `<p>Hi ${user.name},</p><p>Your weekly wellness report is ready! Log in to view your progress and insights.</p>`,
        });
      }
    } catch (error) {
      console.error('Weekly report cron error:', error.message);
    }
  });

  console.log('Cron jobs initialized');
};
