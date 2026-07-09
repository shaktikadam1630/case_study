import { z } from 'zod';

export const customerSchema = z.object({
  customerName: z.string().min(2),
  mobileNumber: z.string().min(8),
  email: z.string().email(),
  businessName: z.string().min(2),
  gstNumber: z.string().optional(),
  customerType: z.enum(['Retail', 'Wholesale', 'Distributor']),
  address: z.string().min(5),
  status: z.enum(['Lead', 'Active', 'Inactive']),
  followUpDate: z.string().optional(),
});

export const customerNoteSchema = z.object({
  note: z.string().min(2),
});
