import type { NextFunction, Request, Response } from 'express';
import { ApiError } from '../utils/apiError.js';

const friendlyDatabaseMessage = (code?: string) => {
  switch (code) {
    case '3D000':
      return 'Database not found. Ensure the configured database exists.';
    case '28P01':
      return 'Database login failed. Check your database username or password.';
    case 'ECONNREFUSED':
      return 'Could not connect to the database server. Make sure Postgres is running.';
    default:
      return 'Database connection failed. Check the backend environment settings.';
  }
};

export const errorHandler = (error: unknown, _req: Request, res: Response, _next: NextFunction) => {
  if (error instanceof ApiError) {
    res.status(error.statusCode).json({ success: false, message: error.message });
    return;
  }

  if (error && typeof error === 'object' && 'code' in error) {
    const code = String((error as { code?: string }).code ?? '');
    if (['3D000', '28P01', 'ECONNREFUSED'].includes(code)) {
      res.status(503).json({ success: false, message: friendlyDatabaseMessage(code) });
      return;
    }
  }

  const message = error instanceof Error ? 'Something went wrong. Please try again.' : 'Internal server error';
  res.status(500).json({ success: false, message });
};
