import { Request, Response } from 'express';
import * as service from '../services/contact.service';
import { asyncHandler } from '../utils/async-handler';
import { paginationSchema } from '../validators/common';
import { createContactSchema, updateContactSchema } from '../validators/contact';

export const list = asyncHandler(async (req: Request, res: Response) => {
  const q = paginationSchema.parse(req.query);

  res.json({
    success: true,
    data: await service.list(req.user!.id, q.page, q.limit, q.search)
  });
});

export const create = asyncHandler(async (req: Request, res: Response) => {
  const data = createContactSchema.parse(req.body);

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
  const data = updateContactSchema.parse(req.body);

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