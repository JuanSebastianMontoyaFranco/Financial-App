import type { Request, Response } from 'express';
import asyncHandler from '../utils/asyncHandler';
import ApiError from '../utils/ApiError';
import {
  countUnreadNotificationsForUser,
  listNotificationsForUser,
  markAllNotificationsAsRead,
  markNotificationAsRead
} from '../services/notificationService';
import { successResponse } from '../utils/response';

const ensureUser = (req: Request) => {
  if (!req.user) {
    throw new ApiError(401, 'No autenticado');
  }
  return req.user;
};

export const getNotifications = asyncHandler(async (req: Request, res: Response) => {
  const user = ensureUser(req);
  const notifications = await listNotificationsForUser(user.id);
  return successResponse(res, notifications);
});

export const getUnreadCount = asyncHandler(async (req: Request, res: Response) => {
  const user = ensureUser(req);
  const count = await countUnreadNotificationsForUser(user.id);
  return successResponse(res, { count });
});

export const readNotification = asyncHandler(async (req: Request, res: Response) => {
  const user = ensureUser(req);
  const { id } = req.params;
  if (!id) {
    throw new ApiError(400, 'La notificación es requerida');
  }
  const notification = await markNotificationAsRead(id, user.id);

  if (!notification) {
    throw new ApiError(404, 'Notificación no encontrada');
  }

  return successResponse(res, notification, 'Notificación marcada como leída');
});

export const readAllNotifications = asyncHandler(async (req: Request, res: Response) => {
  const user = ensureUser(req);
  await markAllNotificationsAsRead(user.id);
  return successResponse(res, {}, 'Notificaciones marcadas como leídas');
});
