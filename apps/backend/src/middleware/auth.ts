import type { NextFunction, Request, Response } from 'express';
import { ApiError } from '../utils/apiError.js';
import { verifyToken } from '../utils/tokens.js';
import type { UserRole } from '../types/shared.js';

export const auth = (roles: UserRole[] = []) => (req: Request, _res: Response, next: NextFunction) => {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) throw new ApiError(401, 'Missing authorization token');
  const token = header.slice(7);
  const user = verifyToken(token);
  req.user = user;
  if (roles.length && !roles.includes(user.role)) throw new ApiError(403, 'Insufficient permissions');
  next();
};
