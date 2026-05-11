import { User, UserAttributes } from '../database/models/User';

export type SafeUser = Omit<UserAttributes, 'password' | 'failedLoginAttempts' | 'lockUntil'>;

export const sanitizeUser = (user: User): SafeUser => {
  const { password, failedLoginAttempts, lockUntil, ...rest } = user.toJSON() as UserAttributes;
  return rest;
};
