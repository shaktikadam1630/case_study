import { app } from './app.js';
import env from './config/env.js';
import { bootstrapDatabase } from './db/bootstrap.js';

const start = async () => {
  await bootstrapDatabase();
  app.listen(env.port, () => {
    console.log(`Backend API running on http://localhost:${env.port}`);
  });
};

void start();
