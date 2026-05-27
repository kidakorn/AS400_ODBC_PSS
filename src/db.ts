import odbc from 'odbc';
import dotenv from 'dotenv';
dotenv.config();

const connectionString = `DSN=${process.env.DB_DSN};UID=${process.env.DB_USER};PWD=${process.env.DB_PASSWORD};`;

export async function getConnection() {
  const conn = await odbc.connect(connectionString);
  return conn;
}