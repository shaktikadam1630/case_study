import jwt from 'jsonwebtoken';
import env from '../config/env.js';
import type { AuthUser } from '../types/shared.js';

export const signToken = (user: AuthUser) =>
  jwt.sign(user, env.jwtSecret, { expiresIn: '8h' });

export const verifyToken = (token: string): AuthUser => jwt.verify(token, env.jwtSecret) as AuthUser;
