import { readFile } from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import env from '../config/env.js';
import { getPool } from './pool.js';

const moduleDirectory = path.dirname(fileURLToPath(import.meta.url));
const migrationsDirectory = path.resolve(moduleDirectory, '..', '..', 'migrations');

const runSqlFile = async (fileName: string) => {
  const pool = getPool();
  const sql = await readFile(path.join(migrationsDirectory, fileName), 'utf8');
  // Postgres supports multi-statement SQL; keep file intact so
  // procedural blocks (e.g. DO $$ ... $$) execute correctly.
  await pool.query(sql);
};

export const bootstrapDatabase = async () => {
  const pool = getPool();

  // Postgres expects the database to already exist (provisioned via docker-compose or hosting).
  // We only ensure schema + seed data exist.
  await pool.query(`CREATE TABLE IF NOT EXISTS __bootstrap_lock (id INT PRIMARY KEY)`);
  const hasUsersTable = await pool.query<{ exists: boolean }>(
    `SELECT EXISTS (
       SELECT 1
       FROM information_schema.tables
       WHERE table_schema = 'public'
         AND table_name = 'users'
     ) AS exists`,
  );

  if (!hasUsersTable.rows[0]?.exists) {
    await runSqlFile('001_schema.sql');
    await runSqlFile('002_seed.sql');
  }
};
