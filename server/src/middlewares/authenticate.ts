import { NextFunction, Request, Response } from 'express';
import ApiError from '../utils/ApiError';
import { verifyToken } from '../utils/token';

export const authenticate = (req: Request, _res: Response, next: NextFunction) => {
  const header = req.headers.authorization;
  if (!header) {
    throw new ApiError(401, 'Autenticación requerida');
  }

  const [scheme, token] = header.split(' ');
  if (scheme?.toLowerCase() !== 'bearer' || !token) {
    throw new ApiError(401, 'Formato de token inválido');
  }

  try {
    const payload = verifyToken(token);
    req.user = payload;
    next();
  } catch (error) {
    throw new ApiError(401, 'Token inválido o expirado');
  }
};

export const authorize = (roles: Array<'admin' | 'user'>) =>
  (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      throw new ApiError(403, 'Permiso denegado');
    }
    next();
  };
