import { z } from 'zod';
export const createContactSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(255).optional().or(z.literal('')),
  phone: z.string().trim().max(30).optional(),
  company: z.string().trim().max(120).optional(),
  jobTitle: z.string().trim().max(120).optional(),
  notes: z.string().max(5000).optional(),
});
export const updateContactSchema = createContactSchema.partial().refine(v => Object.keys(v).length > 0, 'Provide at least one field to update');
