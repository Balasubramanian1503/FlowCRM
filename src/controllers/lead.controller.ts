import { Request, Response } from 'express';
import * as service from '../services/lead.service';
import { asyncHandler } from '../utils/async-handler';
import { paginationSchema } from '../validators/common';
import { createLeadSchema, updateLeadSchema, leadStatuses } from '../validators/lead';
import { z } from 'zod';

export const list = asyncHandler(async (req: Request, res: Response) => {
  const q = paginationSchema.parse(req.query);
  const status = req.query.status
    ? z.enum(leadStatuses).parse(req.query.status)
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
  const data = createLeadSchema.parse(req.body);

  res.status(201).json({
    success: true,
    data: await service.create(req.user!.id, data)
  });
});

export const get = asyncHandler(async (req: Request, res: Response) => {
  const id = req.params.id as string;

  res.json({
    success: true,
    data: await service.get(req.user!.id, id)
  });
});

export const update = asyncHandler(async (req: Request, res: Response) => {
  const id = req.params.id as string;
  const data = updateLeadSchema.parse(req.body);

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