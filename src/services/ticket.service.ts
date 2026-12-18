import { prisma } from '../config/database';
import { HttpError } from '../utils/http-error';

export async function list(ownerId: string, page: number, limit: number, search?: string, status?: string) {
 const where: any = { ownerId, ...(status ? { status } : {}), ...(search ? { OR: [{ subject: { contains: search, mode: 'insensitive' } }, { description: { contains: search, mode: 'insensitive' } }] } : {}) };
 const [items,total] = await prisma.$transaction([prisma.ticket.findMany({where,include:{customer:{select:{id:true,name:true,email:true}}},orderBy:{updatedAt:'desc'},skip:(page-1)*limit,take:limit}),prisma.ticket.count({where})]);
 return {items,pagination:{page,limit,total,totalPages:Math.ceil(total/limit)}};
}
export async function create(ownerId:string,data:any) {
 if(data.customerId){const customer=await prisma.contact.findFirst({where:{id:data.customerId,ownerId}});if(!customer)throw new HttpError(400,'Customer not found');}
 return prisma.ticket.create({data:{...data,ownerId},include:{customer:true}});
}
export async function update(ownerId:string,id:string,data:any) {
 if(data.customerId){const customer=await prisma.contact.findFirst({where:{id:data.customerId,ownerId}});if(!customer)throw new HttpError(400,'Customer not found');}
 const result=await prisma.ticket.updateMany({where:{id,ownerId},data});if(!result.count)throw new HttpError(404,'Ticket not found');return prisma.ticket.findFirst({where:{id,ownerId},include:{customer:true}});
}
export async function remove(ownerId:string,id:string){const result=await prisma.ticket.deleteMany({where:{id,ownerId}});if(!result.count)throw new HttpError(404,'Ticket not found');}
export async function stats(ownerId:string){const [total,open,inProgress,waiting,resolved,urgent]=await Promise.all([prisma.ticket.count({where:{ownerId}}),prisma.ticket.count({where:{ownerId,status:'OPEN'}}),prisma.ticket.count({where:{ownerId,status:'IN_PROGRESS'}}),prisma.ticket.count({where:{ownerId,status:'WAITING'}}),prisma.ticket.count({where:{ownerId,status:'RESOLVED'}}),prisma.ticket.count({where:{ownerId,priority:'URGENT',status:{notIn:['RESOLVED','CLOSED']}}})]);return {total,open,inProgress,waiting,resolved,urgent};}
