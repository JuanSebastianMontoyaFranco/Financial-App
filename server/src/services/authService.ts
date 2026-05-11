import ApiError from '../utils/ApiError';
import { comparePassword } from '../utils/password';
import { signToken } from '../utils/token';
import User from '../database/models/User';
import crypto from 'crypto';
import { hashPassword } from '../utils/password';
import env from '../config/env';
import { buildPasswordResetEmail, sendMail } from '../utils/mailer';
import { Op } from 'sequelize';

const RESET_TOKEN_TTL_MINUTES = 60;
const MAX_LOGIN_ATTEMPTS = 3;
const LOGIN_LOCK_MINUTES = 15;

function hashResetToken(token: string) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function getLockUntil() {
  return new Date(Date.now() + LOGIN_LOCK_MINUTES * 60 * 1000);
}

function formatLockUntil(lockUntil: Date) {
  return lockUntil.toLocaleString('es-ES', {
    dateStyle: 'medium',
    timeStyle: 'short'
  });
}

export const loginUser = async (email: string, password: string) => {
  const user = await User.findOne({ where: { email } });
  if (!user) {
    throw new ApiError(401, 'Credenciales inválidas');
  }

  const now = new Date();
  if (user.lockUntil && user.lockUntil.getTime() > now.getTime()) {
    throw new ApiError(
      423,
      `Tu cuenta está bloqueada temporalmente por demasiados intentos fallidos. Intenta de nuevo después de ${formatLockUntil(user.lockUntil)}.`
    );
  }

  if (user.lockUntil && user.lockUntil.getTime() <= now.getTime()) {
    await user.update({ failedLoginAttempts: 0, lockUntil: null });
  }

  const valid = await comparePassword(password, user.password);
  if (!valid) {
    const failedLoginAttempts = Number(user.failedLoginAttempts ?? 0) + 1;
    const shouldLock = failedLoginAttempts >= MAX_LOGIN_ATTEMPTS;

    await user.update({
      failedLoginAttempts: shouldLock ? 0 : failedLoginAttempts,
      lockUntil: shouldLock ? getLockUntil() : null
    });

    if (shouldLock) {
      throw new ApiError(
        423,
        `Tu cuenta fue bloqueada temporalmente por ${MAX_LOGIN_ATTEMPTS} intentos fallidos. Intenta nuevamente en ${LOGIN_LOCK_MINUTES} minutos.`
      );
    }

    throw new ApiError(401, 'Credenciales inválidas');
  }

  if (user.failedLoginAttempts || user.lockUntil) {
    await user.update({ failedLoginAttempts: 0, lockUntil: null });
  }

  const token = signToken({ id: user.id, email: user.email, name: user.name, role: user.role });
  return { token, user };
};

export const requestPasswordReset = async (email: string, frontendUrl = env.frontendUrl) => {
  const user = await User.findOne({ where: { email } });
  if (!user) {
    return null;
  }

  const rawToken = crypto.randomBytes(32).toString('hex');
  const resetPasswordToken = hashResetToken(rawToken);
  const resetPasswordExpires = new Date(Date.now() + RESET_TOKEN_TTL_MINUTES * 60 * 1000);

  await user.update({ resetPasswordToken, resetPasswordExpires });

  const resetUrl = `${frontendUrl.replace(/\/$/, '')}/reset-password/${rawToken}`;
  const subject = 'Recuperación de contraseña';
  const { html, text } = buildPasswordResetEmail({
    name: user.name,
    resetUrl,
    expiresInMinutes: RESET_TOKEN_TTL_MINUTES
  });

  await sendMail({
    to: user.email,
    subject,
    text,
    html
  });

  return user;
};

export const resetPassword = async (token: string, password: string) => {
  const hashedToken = hashResetToken(token);

  const user = await User.findOne({
    where: {
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { [Op.gt]: new Date() }
    }
  });

  if (!user) {
    throw new ApiError(400, 'El enlace de recuperación es inválido o expiró');
  }

  if (!user.resetPasswordExpires || user.resetPasswordExpires.getTime() < Date.now()) {
    await user.update({ resetPasswordToken: null, resetPasswordExpires: null });
    throw new ApiError(400, 'El enlace de recuperación es inválido o expiró');
  }

  const hashedPassword = await hashPassword(password);
  await user.update({
    password: hashedPassword,
    resetPasswordToken: null,
    resetPasswordExpires: null,
    failedLoginAttempts: 0,
    lockUntil: null
  });

  return user;
};
