import { Op } from 'sequelize';
import ActivityLog, { ActivityLogAttributes } from '../database/models/ActivityLog';
import Notification, { NotificationAttributes } from '../database/models/Notification';
import User from '../database/models/User';

export type ActivityInput = Omit<ActivityLogAttributes, 'id' | 'createdAt' | 'updatedAt'>;

export type NotificationInput = Omit<NotificationAttributes, 'id' | 'readAt' | 'createdAt' | 'updatedAt'>;

export const logActivity = async (input: ActivityInput) => {
  return ActivityLog.create(input);
};

export const listActivityLogs = async (limit = 100) => {
  const logs = await ActivityLog.findAll({
    order: [['createdAt', 'DESC']],
    limit,
  });

  const actorIds = Array.from(
    new Set(
      logs
        .map((log) => log.actorUserId)
        .filter((actorId): actorId is number => typeof actorId === 'number')
    )
  );

  const actorUsers = actorIds.length
    ? await User.findAll({
        where: {
          id: {
            [Op.in]: actorIds
          }
        }
      })
    : [];

  const actorNamesById = new Map(
    actorUsers.map((user) => [Number(user.id), user.name])
  );

  return logs.map((log) => {
    const entry = log.toJSON();
    const resolvedActorName = entry.actorUserId ? actorNamesById.get(Number(entry.actorUserId)) : null;

    return {
      ...entry,
      actorName: resolvedActorName || entry.actorName,
      metadata: entry.metadata ?? null,
    };
  });
};

export const createNotification = async (input: NotificationInput) => {
  return Notification.create(input);
};

export const listNotificationsForUser = async (userId: number, limit = 25) => {
  const notifications = await Notification.findAll({
    where: { recipientUserId: userId },
    order: [['createdAt', 'DESC']],
    limit,
  });

  return notifications.map((notification) => ({
    ...notification.toJSON(),
    isRead: Boolean(notification.readAt),
  }));
};

export const countUnreadNotificationsForUser = async (userId: number) => {
  return Notification.count({
    where: {
      recipientUserId: userId,
      readAt: { [Op.is]: null },
    },
  });
};

export const markNotificationAsRead = async (notificationId: string, userId: number) => {
  const notification = await Notification.findOne({
    where: {
      id: notificationId,
      recipientUserId: userId,
    },
  });

  if (!notification) {
    return null;
  }

  if (!notification.readAt) {
    await notification.update({ readAt: new Date() });
  }

  return {
    ...notification.toJSON(),
    isRead: true,
  };
};

export const markAllNotificationsAsRead = async (userId: number) => {
  await Notification.update(
    { readAt: new Date() },
    {
      where: {
        recipientUserId: userId,
        readAt: { [Op.is]: null },
      },
    }
  );
};

export const notifyAdmins = async (input: Omit<NotificationInput, 'recipientUserId'>) => {
  const admins = await User.findAll({ where: { role: 'admin' } });
  await Promise.all(
    admins.map((admin) =>
      createNotification({
        ...input,
        recipientUserId: Number(admin.id),
      })
    )
  );
};
