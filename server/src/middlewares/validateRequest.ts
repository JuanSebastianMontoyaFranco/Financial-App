import { NextFunction, Request, Response } from 'express';
import { validationResult } from 'express-validator';
import ApiError from '../utils/ApiError';

export const validate = (req: Request, _res: Response, next: NextFunction) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const mapped = errors.array().map((err) => err.msg);
    console.error('[validateRequest] validation failed', {
      path: req.path,
      method: req.method,
      bodyKeys: Object.keys(req.body ?? {}),
      errors: errors.array().map((err) => {
        const item = err as { path?: string; msg: string; value?: unknown };
        return {
          field: item.path,
          msg: item.msg,
          valueType: typeof item.value,
          valueLength: typeof item.value === 'string' ? item.value.length : undefined
        };
      })
    });
    throw new ApiError(422, mapped.join(', '));
  }
  next();
};
