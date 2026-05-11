import type { Request, Response } from 'express';
import { createdResponse, successResponse } from '../utils/response';
import { createUser, deleteUser, getUserById, listUsers, updateUser } from '../services/userService';
import asyncHandler from '../utils/asyncHandler';
import ApiError from '../utils/ApiError';
import fs from 'fs';
import path from 'path';
import User from '../database/models/User';
import { sanitizeUser } from '../utils/sanitizeUser';
import { createNotification, logActivity } from '../services/notificationService';

const extractId = (req: Request) => {
  const { id } = req.params;
  if (!id) {
    throw new ApiError(400, 'El usuario es requerido');
  }
  return id;
};

const actorName = (req: Request) => req.user?.name ?? req.user?.email ?? 'Sistema';
const actorIdentity = (req: Request) => ({
  id: req.user?.id,
  name: req.user?.name ?? req.user?.email ?? 'Sistema',
  email: req.user?.email ?? null,
  role: req.user?.role ?? null
});

export const getUsers = asyncHandler(async (_req: Request, res: Response) => {
  const users = await listUsers();
  return successResponse(res, users);
});

export const getUser = asyncHandler(async (req: Request, res: Response) => {
  const user = await getUserById(extractId(req));
  return successResponse(res, user);
});

export const getProfile = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new ApiError(401, 'No autenticado');
  }
  const user = await getUserById(req.user.id);
  return successResponse(res, user);
});

export const updateProfile = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new ApiError(401, 'No autenticado');
  }

  const payload = {
    name: typeof req.body.name === 'string' ? req.body.name.trim() : undefined,
    email: typeof req.body.email === 'string' ? req.body.email.trim() : undefined,
    password: typeof req.body.password === 'string' ? req.body.password : undefined
  };

  const updated = await updateUser(String(req.user.id), payload);
    await logActivity({
      actorUserId: req.user.id,
      actorName: actorName(req),
      action: 'user.profile.updated',
      title: 'Perfil actualizado',
      description: `${actorName(req)} actualizó su perfil`,
      entityType: 'user',
      entityId: String(req.user.id),
      metadata: { changes: Object.keys(payload), actor: actorIdentity(req) }
    });

  await createNotification({
    recipientUserId: req.user.id,
    actorUserId: req.user.id,
    actorName: actorName(req),
    type: 'user.profile.updated',
    title: 'Perfil actualizado',
      message: 'Tu perfil se actualizó correctamente.',
      entityType: 'user',
      entityId: String(req.user.id),
      link: '/perfil',
      metadata: { changes: Object.keys(payload), actor: actorIdentity(req) }
    });

  return successResponse(res, updated, 'Perfil actualizado');
});

export const postUser = asyncHandler(async (req: Request, res: Response) => {
  const { confirmPassword: _confirmPassword, ...payload } = req.body;
  const user = await createUser(payload);
  if (req.user) {
    await logActivity({
      actorUserId: req.user.id,
      actorName: actorName(req),
      action: 'user.created',
      title: 'Usuario creado',
      description: `${actorName(req)} creó a ${user.name}`,
      entityType: 'user',
      entityId: String(user.id),
      metadata: { user: { id: user.id, name: user.name, email: user.email, role: user.role }, actor: actorIdentity(req) }
    });

    await createNotification({
      recipientUserId: req.user.id,
      actorUserId: req.user.id,
      actorName: actorName(req),
      type: 'user.created',
      title: 'Usuario creado',
      message: `Creaste a ${user.name}.`,
      entityType: 'user',
      entityId: String(user.id),
      link: '/admin/usuarios',
      metadata: { user: { id: user.id, name: user.name, email: user.email, role: user.role }, actor: actorIdentity(req) }
    });
  }
  return createdResponse(res, user, 'Usuario creado');
});

export const putUser = asyncHandler(async (req: Request, res: Response) => {
  const { confirmPassword: _confirmPassword, ...payload } = req.body;
  const updated = await updateUser(extractId(req), payload);
  if (req.user) {
    await logActivity({
      actorUserId: req.user.id,
      actorName: actorName(req),
      action: 'user.updated',
      title: 'Usuario actualizado',
      description: `${actorName(req)} actualizó a un usuario`,
      entityType: 'user',
      entityId: String(updated.id),
      metadata: { changes: Object.keys(payload), actor: actorIdentity(req) }
    });

    await createNotification({
      recipientUserId: req.user.id,
      actorUserId: req.user.id,
      actorName: actorName(req),
      type: 'user.updated',
      title: 'Usuario actualizado',
      message: `Actualizaste al usuario ${updated.name}.`,
      entityType: 'user',
      entityId: String(updated.id),
      link: '/admin/usuarios',
      metadata: { changes: Object.keys(payload), actor: actorIdentity(req) }
    });
  }
  return successResponse(res, updated, 'Usuario actualizado');
});

export const removeUser = asyncHandler(async (req: Request, res: Response) => {
  const userId = extractId(req);
  const removedUser = await getUserById(userId);
  await deleteUser(userId);
  if (req.user) {
    await logActivity({
      actorUserId: req.user.id,
      actorName: actorName(req),
      action: 'user.deleted',
      title: 'Usuario eliminado',
      description: `${actorName(req)} eliminó al usuario ${removedUser.name}`,
      entityType: 'user',
      entityId: String(removedUser.id),
      metadata: { removedUser: { id: removedUser.id, name: removedUser.name, email: removedUser.email, role: removedUser.role }, actor: actorIdentity(req) }
    });

    await createNotification({
      recipientUserId: req.user.id,
      actorUserId: req.user.id,
      actorName: actorName(req),
      type: 'user.deleted',
      title: 'Usuario eliminado',
      message: `Eliminaste a ${removedUser.name}.`,
      entityType: 'user',
      entityId: String(removedUser.id),
      link: '/admin/usuarios',
      metadata: { removedUser: { id: removedUser.id, name: removedUser.name, email: removedUser.email, role: removedUser.role }, actor: actorIdentity(req) }
    });
  }
  return successResponse(res, {}, 'Usuario eliminado');
});

export const updateAvatar = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new ApiError(401, 'No autenticado');
  }

  if (!req.file) {
    throw new ApiError(400, 'Adjunta una imagen de perfil');
  }

  const user = await User.findByPk(req.user.id);
  if (!user) {
    throw new ApiError(404, 'Usuario no encontrado');
  }

  const newAvatar = `/uploads/${req.file.filename}`;
  if (user.avatar) {
    const currentPath = path.resolve(process.cwd(), user.avatar.replace(/^\//, ''));
    if (fs.existsSync(currentPath)) {
      fs.unlinkSync(currentPath);
    }
  }

  await user.update({ avatar: newAvatar });
  await logActivity({
    actorUserId: req.user.id,
    actorName: actorName(req),
    action: 'user.avatar.updated',
    title: 'Avatar actualizado',
    description: `${actorName(req)} actualizó su avatar`,
    entityType: 'user',
    entityId: String(user.id),
    metadata: { avatar: newAvatar, actor: actorIdentity(req) }
  });

  await createNotification({
    recipientUserId: req.user.id,
    actorUserId: req.user.id,
    actorName: actorName(req),
    type: 'user.avatar.updated',
    title: 'Foto de perfil actualizada',
    message: 'Tu foto de perfil se actualizó correctamente.',
    entityType: 'user',
    entityId: String(user.id),
    link: '/perfil',
    metadata: { avatar: newAvatar, actor: actorIdentity(req) }
  });
  return res.json({ data: sanitizeUser(user), message: 'Foto de perfil actualizada' });
});

export const removeAvatar = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new ApiError(401, 'No autenticado');
  }

  const user = await User.findByPk(req.user.id);
  if (!user) {
    throw new ApiError(404, 'Usuario no encontrado');
  }

  if (user.avatar) {
    const currentPath = path.resolve(process.cwd(), user.avatar.replace(/^\//, ''));
    if (fs.existsSync(currentPath)) {
      fs.unlinkSync(currentPath);
    }
  }

  await user.update({ avatar: null });
  await logActivity({
    actorUserId: req.user.id,
    actorName: actorName(req),
    action: 'user.avatar.deleted',
    title: 'Avatar eliminado',
    description: `${actorName(req)} eliminó su avatar`,
    entityType: 'user',
    entityId: String(user.id),
    metadata: { actor: actorIdentity(req) }
  });

  await createNotification({
    recipientUserId: req.user.id,
    actorUserId: req.user.id,
    actorName: actorName(req),
    type: 'user.avatar.deleted',
    title: 'Foto de perfil eliminada',
    message: 'Tu foto de perfil fue eliminada correctamente.',
    entityType: 'user',
    entityId: String(user.id),
    link: '/perfil',
    metadata: { actor: actorIdentity(req) }
  });
  return res.json({ data: sanitizeUser(user), message: 'Foto de perfil eliminada' });
});
