import { Request, Response } from 'express';
import { z } from 'zod';
import { asyncHandler } from '../utils/async-handler';
import * as service from '../services/ticket.service';
import { paginationSchema } from '../validators/common';

const createSchema = z.object({
  subject: z.string().trim().min(3).max(180),
  description: z.string().trim().min(5).max(5000),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).optional(),
  category: z.string().trim().max(80).optional(),
  customerId: z.string().uuid().nullable().optional()
});

const updateSchema = createSchema.partial().extend({
  status: z.enum([
    'OPEN',
    'IN_PROGRESS',
    'WAITING',
    'RESOLVED',
    'CLOSED'
  ]).optional()
});

export const list = asyncHandler(async (req: Request, res: Response) => {
  const q = paginationSchema.parse(req.query);

  const status =
    typeof req.query.status === 'string'
      ? req.query.status
      : undefined;

  res.json({
    success: true,
    data: await service.list(
      req.user!.id,
      q.page,
      q.limit,
      q.search,
      status
    )
  });
});

export const create = asyncHandler(async (req: Request, res: Response) => {
  const data = createSchema.parse(req.body);

  res.status(201).json({
    success: true,
    data: await service.create(req.user!.id, data)
  });
});

export const update = asyncHandler(async (req: Request, res: Response) => {
  const id = req.params.id as string;
  const data = updateSchema.parse(req.body);

  res.json({
    success: true,
    data: await service.update(req.user!.id, id, data)
  });
});

export const remove = asyncHandler(async (req: Request, res: Response) => {
  const id = req.params.id as string;

  await service.remove(req.user!.id, id);

  res.status(204).send();
});

export const stats = asyncHandler(async (req: Request, res: Response) => {
  res.json({
    success: true,
    data: await service.stats(req.user!.id)
  });
});