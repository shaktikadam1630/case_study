import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import { challanSchema } from '../schemas/challan.js';
import { auth } from '../middleware/auth.js';
import { storeService } from '../services/storeService.js';
import { ApiError } from '../utils/apiError.js';
import { paginationSchema } from '../schemas/common.js';

export const challanRouter = Router();

challanRouter.get(
  '/',
  auth(['Admin', 'Sales', 'Accounts']),
  asyncHandler(async (req, res) => {
    const query = paginationSchema.parse(req.query);
    const result = await storeService.listChallans(query.page, query.limit);
    res.json({ success: true, data: result.items, meta: { page: query.page, limit: query.limit, total: result.total } });
  }),
);

challanRouter.get(
  '/:id',
  auth(['Admin', 'Sales', 'Accounts']),
  asyncHandler(async (req, res) => {
    const challan = await storeService.getChallan(Number(req.params.id));
    if (!challan) throw new ApiError(404, 'Challan not found');
    res.json({ success: true, data: challan });
  }),
);

challanRouter.post(
  '/',
  auth(['Admin', 'Sales']),
  asyncHandler(async (req, res) => {
    const data = challanSchema.parse(req.body);
    const challan = await storeService.createChallan({ ...data, createdBy: req.user?.fullName ?? 'System' });
    res.status(201).json({ success: true, data: challan });
  }),
);

challanRouter.put(
  '/:id',
  auth(['Admin', 'Sales']),
  asyncHandler(async (req, res) => {
    const data = challanSchema.parse(req.body);
    const challan = await storeService.updateChallan(Number(req.params.id), {
      ...data,
      createdBy: req.user?.fullName ?? 'System',
    });
    res.json({ success: true, data: challan });
  }),
);

challanRouter.patch(
  '/:id/confirm',
  auth(['Admin', 'Sales']),
  asyncHandler(async (req, res) => {
    const challan = await storeService.confirmChallan(Number(req.params.id), req.user?.fullName ?? 'System');
    res.json({ success: true, data: challan });
  }),
);

challanRouter.patch(
  '/:id/cancel',
  auth(['Admin', 'Sales']),
  asyncHandler(async (req, res) => {
    const challan = await storeService.cancelChallan(Number(req.params.id));
    res.json({ success: true, data: challan });
  }),
);

