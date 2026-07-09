import { z } from 'zod';

export const challanSchema = z.object({
  customerId: z.coerce.number().int().positive(),
  status: z.enum(['Draft', 'Confirmed', 'Cancelled']),
  items: z.array(
    z.object({
      productId: z.coerce.number().int().positive(),
      quantity: z.coerce.number().int().positive(),
    }),
  ).min(1),
});
