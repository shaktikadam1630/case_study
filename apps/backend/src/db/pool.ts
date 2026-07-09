import env from '../config/env.js';
import { Pool } from 'pg';

let pool: Pool | null = null;

export const getPool = () => {
  if (!pool) {
    pool = new Pool(
      env.databaseUrl
        ? { connectionString: env.databaseUrl, max: 10 }
        : {
            host: env.db.host,
            port: env.db.port,
            user: env.db.user,
            password: env.db.password,
            database: env.db.name,
            max: 10,
          },
    );
  }

  return pool;
};
