import { prisma } from '../config/database';
import { HttpError } from '../utils/http-error';

export async function list(ownerId: string, page: number, limit: number, search?: string, status?: any) {
  const where = { ownerId, ...(status ? { status } : {}), ...(search ? { OR: [{ title: { contains: search, mode: 'insensitive' as const } }, { description: { contains: search, mode: 'insensitive' as const } }] } : {}) };
  const [items, total] = await prisma.$transaction([
    prisma.lead.findMany({ where, include: { contact: { select: { id: true, name: true, email: true } } }, orderBy: { createdAt: 'desc' }, skip: (page - 1) * limit, take: limit }),
    prisma.lead.count({ where }),
  ]);
  return { items, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } };
}
export async function create(ownerId: string, data: any) {
  if (data.contactId) {
    const contact = await prisma.contact.findFirst({ where: { id: data.contactId, ownerId }, select: { id: true } });
    if (!contact) throw new HttpError(400, 'Selected contact does not exist');
  }
  return prisma.lead.create({ data: { ...data, ownerId } });
}
export async function get(ownerId: string, id: string) {
  const item = await prisma.lead.findFirst({ where: { id, ownerId }, include: { contact: true } });
  if (!item) throw new HttpError(404, 'Lead not found');
  return item;
}
export async function update(ownerId: string, id: string, data: any) {
  if (data.contactId) {
    const contact = await prisma.contact.findFirst({ where: { id: data.contactId, ownerId }, select: { id: true } });
    if (!contact) throw new HttpError(400, 'Selected contact does not exist');
  }
  const result = await prisma.lead.updateMany({ where: { id, ownerId }, data });
  if (!result.count) throw new HttpError(404, 'Lead not found');
  return prisma.lead.findUniqueOrThrow({ where: { id }, include: { contact: true } });
}
export async function remove(ownerId: string, id: string) {
  const result = await prisma.lead.deleteMany({ where: { id, ownerId } });
  if (!result.count) throw new HttpError(404, 'Lead not found');
  return { id };
}
export async function stats(ownerId: string) {
  const [total, grouped, value] = await Promise.all([
    prisma.lead.count({ where: { ownerId } }),
    prisma.lead.groupBy({ by: ['status'], where: { ownerId }, _count: { _all: true } }),
    prisma.lead.aggregate({ where: { ownerId, status: { not: 'LOST' } }, _sum: { value: true } }),
  ]);
  return { total, byStatus: Object.fromEntries(grouped.map(g => [g.status, g._count._all])), pipelineValue: value._sum.value ?? 0 };
}
