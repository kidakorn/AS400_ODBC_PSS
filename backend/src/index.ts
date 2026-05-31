import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { getConnection } from './db';
import { getCache, setCache, clearCache } from './cache';
import {
  issueRequisition,
  returnRequisition,
  approveRequisition,
  receivePO,
} from './procedures';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const LIB = 'X0250661';

// Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'PSS Backend running' });
});

// ===== STOCK =====
app.get('/api/stock', async (req, res) => {
  try {
    const cached = getCache('stock:all');
    if (cached) return res.json(cached);

    const conn = await getConnection();
    const result = await conn.query(
      `SELECT * FROM ${LIB}.ITEM_MASTER ORDER BY ITEM_CODE`
    );
    await conn.close();
    setCache('stock:all', result, 60); // cache 60 วินาที
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

// GET stock alerts
app.get('/api/stock/alerts', async (req, res) => {
  try {
    const conn = await getConnection();
    const result = await conn.query(`
      SELECT A.*, I.ITEM_NAME
      FROM ${LIB}.STOCK_ALERT A
      LEFT JOIN ${LIB}.ITEM_MASTER I ON A.ITEM_CODE = I.ITEM_CODE
      ORDER BY A.ALERT_DATE DESC
      FETCH FIRST 20 ROWS ONLY
    `);
    await conn.close();
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

// ===== REQUISITION =====
app.get('/api/requisition', async (req, res) => {
  try {
    const cached = getCache('req:all');
    if (cached) return res.json(cached);

    const conn = await getConnection();
    const result = await conn.query(`
      SELECT H.REQ_NO, H.REQ_DATE, H.REQ_BY,
             H.DEPT, H.STATUS, H.APPROVED_BY,
             COUNT(D.LINE_NO) AS ITEM_COUNT
      FROM ${LIB}.REQ_HEADER H
      LEFT JOIN ${LIB}.REQ_DETAIL D ON H.REQ_NO = D.REQ_NO
      GROUP BY H.REQ_NO, H.REQ_DATE, H.REQ_BY,
               H.DEPT, H.STATUS, H.APPROVED_BY
      ORDER BY H.REQ_DATE DESC
    `);
    await conn.close();
    setCache('req:all', result, 30);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

app.get('/api/requisition/:reqNo', async (req, res) => {
  const { reqNo } = req.params;
  try {
    const cacheKey = `req:${reqNo}`;
    const cached = getCache(cacheKey);
    if (cached) return res.json(cached);

    const conn = await getConnection();
    const header = await conn.query(
      `SELECT * FROM ${LIB}.REQ_HEADER WHERE REQ_NO = ?`, [reqNo]
    );
    const detail = await conn.query(`
      SELECT D.*, I.ITEM_NAME, I.UNIT
      FROM ${LIB}.REQ_DETAIL D
      LEFT JOIN ${LIB}.ITEM_MASTER I ON D.ITEM_CODE = I.ITEM_CODE
      WHERE D.REQ_NO = ?
      ORDER BY D.LINE_NO
    `, [reqNo]);
    await conn.close();

    const data = { header: (header as any[])[0], detail };
    setCache(cacheKey, data, 30);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

app.post('/api/requisition', async (req, res) => {
  const { reqNo, reqDate, reqBy, dept, items } = req.body;
  try {
    const conn = await getConnection();
    await conn.query(`
      INSERT INTO ${LIB}.REQ_HEADER (REQ_NO, REQ_DATE, REQ_BY, DEPT, STATUS, APPROVED_BY)
      VALUES (?, ?, ?, ?, 'PENDING', '')
    `, [reqNo, reqDate, reqBy, dept]);

    for (let i = 0; i < items.length; i++) {
      const { itemCode, qty } = items[i];
      await conn.query(`
        INSERT INTO ${LIB}.REQ_DETAIL (REQ_NO, LINE_NO, ITEM_CODE, QTY_REQ, QTY_ISSUE)
        VALUES (?, ?, ?, ?, 0)
      `, [reqNo, i + 1, itemCode, qty]);
    }
    await conn.close();
    clearCache('req:');
    res.json({ success: true, reqNo });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

// PATCH approve
app.patch('/api/requisition/:reqNo/approve', async (req, res) => {
  const { reqNo } = req.params;
  const { approvedBy } = req.body;
  try {
    await approveRequisition(reqNo, approvedBy ?? 'Admin');
    clearCache('req:');
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});


// PATCH issue
app.patch('/api/requisition/:reqNo/issue', async (req, res) => {
  const { reqNo } = req.params;
  try {
    await issueRequisition(reqNo);
    clearCache('req:');
    clearCache('stock:');
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

// PATCH return
app.patch('/api/requisition/:reqNo/return', async (req, res) => {
  const { reqNo } = req.params;
  try {
    await returnRequisition(reqNo);
    clearCache('req:');
    clearCache('stock:');
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});


// ===== VENDOR =====
app.get('/api/vendor', async (req, res) => {
  try {
    const cached = getCache('vendor:all');
    if (cached) return res.json(cached);

    const conn = await getConnection();
    const result = await conn.query(
      `SELECT * FROM ${LIB}.VENDOR_MASTER ORDER BY VENDOR_CODE`
    );
    await conn.close();
    setCache('vendor:all', result, 300); // cache 5 นาที
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

app.get('/api/vendor/:vendorCode', async (req, res) => {
  const { vendorCode } = req.params;
  try {
    const conn = await getConnection();
    const result = await conn.query(
      `SELECT * FROM ${LIB}.VENDOR_MASTER WHERE VENDOR_CODE = ?`, [vendorCode]
    ) as any[];
    await conn.close();
    if (result.length === 0) return res.status(404).json({ error: 'Not found' });
    res.json(result[0]);
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

app.post('/api/vendor', async (req, res) => {
  const { vendorCode, vendorName, contact, phone, email, address } = req.body;
  try {
    const conn = await getConnection();
    await conn.query(`
      INSERT INTO ${LIB}.VENDOR_MASTER
        (VENDOR_CODE, VENDOR_NAME, CONTACT, PHONE, EMAIL, ADDRESS)
      VALUES (?, ?, ?, ?, ?, ?)
    `, [vendorCode, vendorName, contact, phone, email, address]);
    await conn.close();
    clearCache('vendor:');
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

app.put('/api/vendor/:vendorCode', async (req, res) => {
  const { vendorCode } = req.params;
  const { vendorName, contact, phone, email, address } = req.body;
  try {
    const conn = await getConnection();
    await conn.query(`
      UPDATE ${LIB}.VENDOR_MASTER
      SET VENDOR_NAME = ?, CONTACT = ?, PHONE = ?, EMAIL = ?, ADDRESS = ?
      WHERE VENDOR_CODE = ?
    `, [vendorName, contact, phone, email, address, vendorCode]);
    await conn.close();
    clearCache('vendor:');
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

app.delete('/api/vendor/:vendorCode', async (req, res) => {
  const { vendorCode } = req.params;
  try {
    const conn = await getConnection();
    await conn.query(
      `DELETE FROM ${LIB}.VENDOR_MASTER WHERE VENDOR_CODE = ?`, [vendorCode]
    );
    await conn.close();
    clearCache('vendor:');
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

// ===== PURCHASE ORDER =====
app.get('/api/purchase-order', async (req, res) => {
  try {
    const cached = getCache('po:all');
    if (cached) return res.json(cached);

    const conn = await getConnection();
    const result = await conn.query(`
      SELECT H.PO_NO, H.PO_DATE, H.VENDOR_CODE,
             V.VENDOR_NAME, H.STATUS, H.TOTAL_AMT, H.REMARK,
             COUNT(D.LINE_NO) AS ITEM_COUNT
      FROM ${LIB}.PO_HEADER H
      LEFT JOIN ${LIB}.VENDOR_MASTER V ON H.VENDOR_CODE = V.VENDOR_CODE
      LEFT JOIN ${LIB}.PO_DETAIL D ON H.PO_NO = D.PO_NO
      GROUP BY H.PO_NO, H.PO_DATE, H.VENDOR_CODE,
               V.VENDOR_NAME, H.STATUS, H.TOTAL_AMT, H.REMARK
      ORDER BY H.PO_DATE DESC
    `);
    await conn.close();
    setCache('po:all', result, 30);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

app.get('/api/purchase-order/:poNo', async (req, res) => {
  const { poNo } = req.params;
  try {
    const cacheKey = `po:${poNo}`;
    const cached = getCache(cacheKey);
    if (cached) return res.json(cached);

    const conn = await getConnection();
    const header = await conn.query(`
      SELECT H.*, V.VENDOR_NAME
      FROM ${LIB}.PO_HEADER H
      LEFT JOIN ${LIB}.VENDOR_MASTER V ON H.VENDOR_CODE = V.VENDOR_CODE
      WHERE H.PO_NO = ?
    `, [poNo]) as any[];
    const detail = await conn.query(`
      SELECT D.*, I.ITEM_NAME, I.UNIT
      FROM ${LIB}.PO_DETAIL D
      LEFT JOIN ${LIB}.ITEM_MASTER I ON D.ITEM_CODE = I.ITEM_CODE
      WHERE D.PO_NO = ?
      ORDER BY D.LINE_NO
    `, [poNo]) as any[];
    await conn.close();

    if (header.length === 0) return res.status(404).json({ error: 'Not found' });
    const data = { header: header[0], detail };
    setCache(cacheKey, data, 30);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

app.post('/api/purchase-order', async (req, res) => {
  const { poNo, poDate, vendorCode, remark, items } = req.body;
  try {
    const conn = await getConnection();
    const totalAmt = items.reduce(
      (sum: number, i: any) => sum + i.qty * i.unitPrice, 0
    );
    await conn.query(`
      INSERT INTO ${LIB}.PO_HEADER
        (PO_NO, PO_DATE, VENDOR_CODE, STATUS, TOTAL_AMT, REMARK)
      VALUES (?, ?, ?, 'DRAFT', ?, ?)
    `, [poNo, poDate, vendorCode, totalAmt, remark]);

    for (let i = 0; i < items.length; i++) {
      const { itemCode, qty, unitPrice } = items[i];
      await conn.query(`
        INSERT INTO ${LIB}.PO_DETAIL
          (PO_NO, LINE_NO, ITEM_CODE, QTY_ORDER, UNIT_PRICE, QTY_RECEIVE)
        VALUES (?, ?, ?, ?, ?, 0)
      `, [poNo, i + 1, itemCode, qty, unitPrice]);
    }
    await conn.close();
    clearCache('po:');
    res.json({ success: true, poNo });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

app.patch('/api/purchase-order/:poNo/approve', async (req, res) => {
  const { poNo } = req.params;
  try {
    const conn = await getConnection();
    await conn.query(`
      UPDATE ${LIB}.PO_HEADER SET STATUS = 'APPROVED' WHERE PO_NO = ?
    `, [poNo]);
    await conn.close();
    clearCache('po:');
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

// ===== RECEIVE =====
app.get('/api/receive', async (req, res) => {
  try {
    const cached = getCache('receive:all');
    if (cached) return res.json(cached);

    const conn = await getConnection();
    const result = await conn.query(`
      SELECT H.PO_NO, H.PO_DATE, H.VENDOR_CODE,
             V.VENDOR_NAME, H.STATUS, H.TOTAL_AMT
      FROM ${LIB}.PO_HEADER H
      LEFT JOIN ${LIB}.VENDOR_MASTER V ON H.VENDOR_CODE = V.VENDOR_CODE
      WHERE H.STATUS = 'APPROVED' OR H.STATUS = 'RECEIVED'
      ORDER BY H.PO_DATE DESC
    `);
    await conn.close();
    setCache('receive:all', result, 30);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

// POST receive
app.post('/api/receive', async (req, res) => {
  const { poNo, items } = req.body;
  try {
    await receivePO(poNo, items);
    clearCache('po:');
    clearCache('receive:');
    clearCache('stock:');
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

// ===== DASHBOARD =====
app.get('/api/dashboard', async (req, res) => {
  try {
    const cached = getCache('dashboard');
    if (cached) return res.json(cached);

    const conn = await getConnection();

    const todayReq = await conn.query(`
      SELECT COUNT(*) AS TOTAL FROM ${LIB}.REQ_HEADER
      WHERE REQ_DATE = CURRENT_DATE
    `) as any[];

    const pendingReq = await conn.query(`
      SELECT COUNT(*) AS TOTAL FROM ${LIB}.REQ_HEADER
      WHERE STATUS = 'PENDING'
    `) as any[];

    const lowStock = await conn.query(`
      SELECT COUNT(*) AS TOTAL FROM ${LIB}.ITEM_MASTER
      WHERE QTY_ONHAND < QTY_MIN
    `) as any[];

    const recentReq = await conn.query(`
      SELECT H.REQ_NO, H.REQ_DATE, H.REQ_BY,
             H.DEPT, H.STATUS,
             COUNT(D.LINE_NO) AS ITEM_COUNT
      FROM ${LIB}.REQ_HEADER H
      LEFT JOIN ${LIB}.REQ_DETAIL D ON H.REQ_NO = D.REQ_NO
      GROUP BY H.REQ_NO, H.REQ_DATE, H.REQ_BY, H.DEPT, H.STATUS
      ORDER BY H.REQ_DATE DESC
      FETCH FIRST 5 ROWS ONLY
    `) as any[];

    await conn.close();

    const data = {
      todayReq: todayReq[0].TOTAL,
      pendingReq: pendingReq[0].TOTAL,
      lowStock: lowStock[0].TOTAL,
      recentReq,
    };

    setCache('dashboard', data, 60);
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

const PORT = process.env.PORT ?? 4000;
app.listen(PORT, () => {
  console.log(`PSS Backend running on port ${PORT}`);
});