import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { Prisma } from '@prisma/client';
import { HttpError } from '../utils/http-error';

export function notFound(_req: Request, res: Response) {
  res.status(404).json({ success: false, error: { message: 'Route not found' } });
}

export function errorHandler(error: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (error instanceof ZodError) {
    return res.status(400).json({ success: false, error: { message: 'Validation failed', details: error.issues.map(i => ({ field: i.path.join('.'), message: i.message })) } });
  }
  if (error instanceof HttpError) {
    return res.status(error.statusCode).json({ success: false, error: { message: error.message } });
  }
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
    return res.status(409).json({ success: false, error: { message: 'A record with this unique value already exists' } });
  }
  console.error(error);
  return res.status(500).json({ success: false, error: { message: 'Internal server error' } });
}
