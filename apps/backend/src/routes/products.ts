import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import { paginationSchema } from '../schemas/common.js';
import { productSchema, stockMovementSchema } from '../schemas/product.js';
import { auth } from '../middleware/auth.js';
import { storeService } from '../services/storeService.js';
import { ApiError } from '../utils/apiError.js';

export const productRouter = Router();

productRouter.get(
  '/',
  auth(['Admin', 'Warehouse', 'Sales']),
  asyncHandler(async (req, res) => {
    const query = paginationSchema.parse(req.query);
    const result = await storeService.listProducts(
      query.search,
      req.query.category as string | undefined,
      query.page,
      query.limit,
    );
    res.json({ success: true, data: result.items, meta: { page: query.page, limit: query.limit, total: result.total } });
  }),
);

productRouter.get(
  '/:id',
  auth(['Admin', 'Warehouse', 'Sales']),
  asyncHandler(async (req, res) => {
    const product = await storeService.getProduct(Number(req.params.id));
    if (!product) throw new ApiError(404, 'Product not found');
    res.json({ success: true, data: product });
  }),
);

productRouter.post(
  '/',
  auth(['Admin', 'Warehouse']),
  asyncHandler(async (req, res) => {
    const data = productSchema.parse(req.body);
    const product = await storeService.createProduct(data);
    res.status(201).json({ success: true, data: product });
  }),
);

productRouter.put(
  '/:id',
  auth(['Admin', 'Warehouse']),
  asyncHandler(async (req, res) => {
    const data = productSchema.parse(req.body);
    const product = await storeService.updateProduct(Number(req.params.id), data);
    res.json({ success: true, data: product });
  }),
);

// Delete is not required by the case study (keep surface area minimal).

// Stock Movements
productRouter.get(
  '/stock-movements',
  auth(['Admin', 'Warehouse']),
  asyncHandler(async (req, res) => {
    const productId = req.query.productId ? Number(req.query.productId) : undefined;
    res.json({ success: true, data: await storeService.listStockMovements(productId) });
  }),
);

productRouter.post(
  '/stock-movements',
  auth(['Admin', 'Warehouse']),
  asyncHandler(async (req, res) => {
    const data = stockMovementSchema.parse(req.body);
    const movement = await storeService.recordStockMovement(
      data.productId,
      data.quantityChanged,
      data.movementType,
      data.reason,
      req.user?.fullName ?? 'System',
    );
    res.status(201).json({ success: true, data: movement });
  }),
);

