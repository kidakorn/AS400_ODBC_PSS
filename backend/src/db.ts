import * as odbc from 'odbc';
import dotenv from 'dotenv';
dotenv.config();

const connectionString = `DSN=${process.env.DB_DSN};UID=${process.env.DB_USER};PWD=${process.env.DB_PASSWORD};`;

let pool: odbc.Pool | null = null;

export async function getPool(): Promise<odbc.Pool> {
  if (!pool) {
    pool = await (odbc as any).pool({
      connectionString,
      initialSize: 2,
      maxSize: 10,
    });
  }
  if (!pool) throw new Error('Failed to create connection pool');
  return pool;
}

export async function getConnection() {
  const p = await getPool();
  return p.connect();
}