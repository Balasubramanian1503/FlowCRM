import { prisma } from '../config/database';
import { HttpError } from '../utils/http-error';

export async function list(ownerId: string, page: number, limit: number, search?: string) {
  const where = { ownerId, ...(search ? { OR: [{ name: { contains: search, mode: 'insensitive' as const } }, { email: { contains: search, mode: 'insensitive' as const } }, { company: { contains: search, mode: 'insensitive' as const } }] } : {}) };
  const [items, total] = await prisma.$transaction([
    prisma.contact.findMany({ where, orderBy: { createdAt: 'desc' }, skip: (page - 1) * limit, take: limit }),
    prisma.contact.count({ where }),
  ]);
  return { items, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } };
}
export async function create(ownerId: string, data: any) { return prisma.contact.create({ data: { ...data, email: data.email || null, ownerId } }); }
export async function get(ownerId: string, id: string) {
  const item = await prisma.contact.findFirst({ where: { id, ownerId }, include: { leads: { select: { id: true, title: true, status: true, value: true } } } });
  if (!item) throw new HttpError(404, 'Contact not found');
  return item;
}
export async function update(ownerId: string, id: string, data: any) {
  const result = await prisma.contact.updateMany({ where: { id, ownerId }, data: { ...data, ...(data.email !== undefined ? { email: data.email || null } : {}) } });
  if (!result.count) throw new HttpError(404, 'Contact not found');
  return prisma.contact.findUniqueOrThrow({ where: { id } });
}
export async function remove(ownerId: string, id: string) {
  const result = await prisma.contact.deleteMany({ where: { id, ownerId } });
  if (!result.count) throw new HttpError(404, 'Contact not found');
  return { id };
}
