import jwt from 'jsonwebtoken';
import env from '../config/env';

export interface JwtPayload {
  id: number;
  email: string;
  name: string;
  role: 'admin' | 'user';
}

export const signToken = (payload: JwtPayload) =>
  jwt.sign(payload, env.jwtSecret, { expiresIn: '2h' });

export const verifyToken = (token: string) =>
  jwt.verify(token, env.jwtSecret) as JwtPayload;
