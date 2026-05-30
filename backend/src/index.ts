import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { getConnection } from './db';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'PSS Backend running' });
});

// Stock
app.get('/api/stock', async (req, res) => {
  try {
    const conn = await getConnection();
    const result = await conn.query(`SELECT * FROM QIWS.QCUSTCDT`);
    await conn.close();
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

const PORT = process.env.PORT ?? 4000;
app.listen(PORT, () => {
  console.log(`PSS Backend running on port ${PORT}`);
});