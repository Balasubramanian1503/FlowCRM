import { z } from 'zod';
export const leadStatuses = ['NEW', 'CONTACTED', 'QUALIFIED', 'CONVERTED', 'LOST'] as const;
export const leadSources = ['WEBSITE', 'REFERRAL', 'SOCIAL_MEDIA', 'EMAIL', 'PHONE', 'OTHER'] as const;
export const createLeadSchema = z.object({
  title: z.string().trim().min(2).max(160),
  description: z.string().max(5000).optional(),
  status: z.enum(leadStatuses).optional(),
  source: z.enum(leadSources).optional(),
  value: z.coerce.number().min(0).max(9999999999.99).optional(),
  contactId: z.string().uuid().optional().nullable(),
});
export const updateLeadSchema = createLeadSchema.partial().refine(v => Object.keys(v).length > 0, 'Provide at least one field to update');
