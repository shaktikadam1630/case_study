import { Router } from 'express';
import { authRouter } from './auth.js';
import { customerRouter } from './customers.js';
import { productRouter } from './products.js';
import { challanRouter } from './challans.js';

export const apiRouter = Router();

apiRouter.use('/auth', authRouter);
apiRouter.use('/customers', customerRouter);
apiRouter.use('/products', productRouter);
apiRouter.use('/challans', challanRouter);

apiRouter.get('/health', (_req, res) => {
  res.json({ success: true, data: { status: 'ok' } });
});
