import { Response } from 'express';

export const successResponse = <T>(res: Response, data: T, message = 'Éxito') =>
  res.status(200).json({ message, data });

export const createdResponse = <T>(res: Response, data: T, message = 'Creado') =>
  res.status(201).json({ message, data });
