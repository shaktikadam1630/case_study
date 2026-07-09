import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { loginSchema } from '../schemas/auth.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { ApiError } from '../utils/apiError.js';
import { signToken } from '../utils/tokens.js';
import { storeService } from '../services/storeService.js';
import { auth } from '../middleware/auth.js';

export const authRouter = Router();

authRouter.post(
  '/login',
  asyncHandler(async (req, res) => {
    const payload = loginSchema.parse(req.body);
    const user = await storeService.findUserByEmail(payload.email);
    if (!user) throw new ApiError(401, 'Invalid credentials');
    const isValid = await bcrypt.compare(payload.password, user.passwordHash);
    if (!isValid) throw new ApiError(401, 'Invalid credentials');
    const token = signToken({ id: user.id, fullName: user.fullName, email: user.email, role: user.role });
    res.json({
      success: true,
      data: { token, user: { id: user.id, fullName: user.fullName, email: user.email, role: user.role } },
    });
  }),
);

authRouter.get(
  '/me',
  auth(),
  asyncHandler(async (req, res) => {
    res.json({ success: true, data: req.user });
  }),
);

