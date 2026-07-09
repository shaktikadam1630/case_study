import { z } from 'zod';

export const productSchema = z.object({
  productName: z.string().min(2),
  sku: z.string().min(2),
  category: z.string().min(2),
  unitPrice: z.coerce.number().nonnegative(),
  currentStock: z.coerce.number().nonnegative(),
  minimumStockAlertQuantity: z.coerce.number().nonnegative(),
  location: z.string().min(2),
});

export const stockMovementSchema = z.object({
  productId: z.coerce.number().int().positive(),
  quantityChanged: z.coerce.number().int().positive(),
  movementType: z.enum(['IN', 'OUT']),
  reason: z.string().min(2),
});
