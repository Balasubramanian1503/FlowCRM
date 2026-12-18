import { Request, Response } from 'express';
import { loginSchema, registerSchema } from '../validators/auth';
import * as authService from '../services/auth.service';
import { asyncHandler } from '../utils/async-handler';

export const register = asyncHandler(async (req: Request, res: Response) => {
  const data = registerSchema.parse(req.body);
  const result = await authService.register(data);
  res.status(201).json({ success: true, data: result });
});
export const login = asyncHandler(async (req: Request, res: Response) => {
  const data = loginSchema.parse(req.body);
  const result = await authService.login(data);
  res.status(200).json({ success: true, data: result });
});
export const me = asyncHandler(async (req: Request, res: Response) => {
  res.json({ success: true, data: { user: req.user } });
});
