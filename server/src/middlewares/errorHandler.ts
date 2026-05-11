import { NextFunction, Request, Response } from 'express';
import ApiError from '../utils/ApiError';
import logger from '../config/logger';

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export const errorHandler = (err: Error, _req: Request, res: Response, _next: NextFunction) => {
  if (err instanceof ApiError) {
    logger.warn(err.message, { status: err.status });
    return res.status(err.status).json({ message: err.message });
  }

  logger.error(err.message, { stack: err.stack });
  return res.status(500).json({ message: 'Error interno del servidor' });
};

export const notFoundHandler = (_req: Request, res: Response) =>
  res.status(404).json({ message: 'Ruta no encontrada' });
