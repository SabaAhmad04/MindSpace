import Notification from '../models/Notification.js';

const MAX_NOTIFICATIONS = 100;

export const createNotification = async (userId, { title, description, type, link = '' }) => {
  try {
    const notification = await Notification.create({
      userId,
      title,
      description,
      type,
      link,
    });

    const count = await Notification.countDocuments({ userId });
    if (count > MAX_NOTIFICATIONS) {
      const excess = count - MAX_NOTIFICATIONS;
      const oldest = await Notification.find({ userId })
        .sort({ createdAt: 1 })
        .limit(excess)
        .select('_id');
      const ids = oldest.map((n) => n._id);
      await Notification.deleteMany({ _id: { $in: ids } });
    }

    return notification;
  } catch (error) {
    console.error('Failed to create notification:', error.message);
    return null;
  }
};
