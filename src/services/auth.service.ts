import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../config/database';
import { env } from '../config/env';
import { HttpError } from '../utils/http-error';

export async function register(input: { name: string; email: string; password: string }) {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) throw new HttpError(409, 'An account with this email already exists');
  const passwordHash = await bcrypt.hash(input.password, 12);
  const user = await prisma.user.create({ data: { name: input.name, email: input.email, passwordHash }, select: { id: true, name: true, email: true, createdAt: true } });
  return { user, token: signToken(user.id, user.email) };
}

export async function login(input: { email: string; password: string }) {
  const user = await prisma.user.findUnique({ where: { email: input.email } });
  if (!user || !(await bcrypt.compare(input.password, user.passwordHash))) throw new HttpError(401, 'Invalid email or password');
  return { user: { id: user.id, name: user.name, email: user.email, createdAt: user.createdAt }, token: signToken(user.id, user.email) };
}

function signToken(id: string, email: string) {
  return jwt.sign({ email }, env.JWT_SECRET, { subject: id, expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'] });
}
