import type { Request, Response } from 'express';
import { loginUser, requestPasswordReset, resetPassword } from '../services/authService';
import { createdResponse, successResponse } from '../utils/response';
import asyncHandler from '../utils/asyncHandler';
import { sanitizeUser } from '../utils/sanitizeUser';
import env from '../config/env';
import { createNotification, logActivity } from '../services/notificationService';

function resolveFrontendUrl(req: Request) {
  const originHeader = req.get('origin') || req.get('referer');
  if (originHeader) {
    try {
      return new URL(originHeader).origin;
    } catch (_error) {
      // Fallback below.
    }
  }

  return env.frontendUrl;
}

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body;
  const { token, user } = await loginUser(email, password);
  return successResponse(res, { token, user: sanitizeUser(user) }, 'Inicio de sesión exitoso');
});

export const forgotPassword = asyncHandler(async (req: Request, res: Response) => {
  const { email } = req.body;
  const user = await requestPasswordReset(email, resolveFrontendUrl(req));

  if (user) {
    await logActivity({
      actorUserId: user.id,
      actorName: user.name,
      action: 'password.reset.requested',
      title: 'Solicitud de recuperación de contraseña',
      description: `${user.name} solicitó recuperar su contraseña`,
      entityType: 'user',
      entityId: String(user.id),
      metadata: { user: { id: user.id, name: user.name, email: user.email }, actor: { id: user.id, name: user.name, email: user.email } }
    });

    await createNotification({
      recipientUserId: user.id,
      actorUserId: user.id,
      actorName: user.name,
      type: 'password.reset.requested',
      title: 'Solicitud de recuperación enviada',
      message: 'Recibimos tu solicitud para recuperar la contraseña. Revisa tu correo para continuar.',
      entityType: 'user',
      entityId: String(user.id),
      link: '/login',
      metadata: { user: { id: user.id, name: user.name, email: user.email }, actor: { id: user.id, name: user.name, email: user.email } }
    });
  }

  return successResponse(
    res,
    {},
    'Si el correo existe, te enviaremos un enlace para recuperar tu contraseña'
  );
});

export const setNewPassword = asyncHandler(async (req: Request, res: Response) => {
  const { token, password } = req.body;
  const user = await resetPassword(token, password);

  if (user) {
    await logActivity({
      actorUserId: user.id,
      actorName: user.name,
      action: 'password.updated',
      title: 'Contraseña actualizada',
      description: `${user.name} actualizó su contraseña`,
      entityType: 'user',
      entityId: String(user.id),
      metadata: { user: { id: user.id, name: user.name, email: user.email }, actor: { id: user.id, name: user.name, email: user.email } }
    });

    await createNotification({
      recipientUserId: user.id,
      actorUserId: user.id,
      actorName: user.name,
      type: 'password.updated',
      title: 'Tu contraseña fue actualizada',
      message: 'Tu contraseña se actualizó correctamente. Si no fuiste tú, cambia tu clave de inmediato.',
      entityType: 'user',
      entityId: String(user.id),
      link: '/perfil',
      metadata: { user: { id: user.id, name: user.name, email: user.email }, actor: { id: user.id, name: user.name, email: user.email } }
    });
  }

  return successResponse(res, {}, 'Tu contraseña fue actualizada correctamente');
});
