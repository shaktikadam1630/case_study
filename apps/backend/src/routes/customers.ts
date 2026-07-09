import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import { customerNoteSchema, customerSchema } from '../schemas/customer.js';
import { paginationSchema } from '../schemas/common.js';
import { storeService } from '../services/storeService.js';
import { auth } from '../middleware/auth.js';
import { ApiError } from '../utils/apiError.js';

export const customerRouter = Router();

customerRouter.get(
  '/',
  auth(['Admin', 'Sales', 'Accounts']),
  asyncHandler(async (req, res) => {
    const query = paginationSchema.parse(req.query);
    const result = await storeService.listCustomers(
      query.search,
      req.query.status as string | undefined,
      query.page,
      query.limit,
    );
    res.json({ success: true, data: result.items, meta: { page: query.page, limit: query.limit, total: result.total } });
  }),
);

customerRouter.get(
  '/:id',
  auth(['Admin', 'Sales', 'Accounts']),
  asyncHandler(async (req, res) => {
    const customer = await storeService.getCustomer(Number(req.params.id));
    if (!customer) throw new ApiError(404, 'Customer not found');
    res.json({ success: true, data: customer });
  }),
);

customerRouter.post(
  '/',
  auth(['Admin', 'Sales']),
  asyncHandler(async (req, res) => {
    const data = customerSchema.parse(req.body);
    const customer = await storeService.createCustomer(data);
    res.status(201).json({ success: true, data: customer });
  }),
);

customerRouter.put(
  '/:id',
  auth(['Admin', 'Sales']),
  asyncHandler(async (req, res) => {
    const data = customerSchema.parse(req.body);
    const customer = await storeService.updateCustomer(Number(req.params.id), data);
    res.json({ success: true, data: customer });
  }),
);

customerRouter.post(
  '/:id/notes',
  auth(['Admin', 'Sales']),
  asyncHandler(async (req, res) => {
    const data = customerNoteSchema.parse(req.body);
    const note = await storeService.addCustomerNote(Number(req.params.id), data.note, req.user?.fullName ?? 'System');
    res.status(201).json({ success: true, data: note });
  }),
);

// Delete is not required by the case study (keep surface area minimal).

