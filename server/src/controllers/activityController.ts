import type { Request, Response } from 'express';
import asyncHandler from '../utils/asyncHandler';
import ApiError from '../utils/ApiError';
import { listActivityLogs } from '../services/notificationService';
import { successResponse } from '../utils/response';

export const getActivityLogs = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new ApiError(401, 'No autenticado');
  }

  if (req.user.role !== 'admin') {
    throw new ApiError(403, 'Permiso denegado');
  }

  const logs = await listActivityLogs();
  return successResponse(res, logs);
});
