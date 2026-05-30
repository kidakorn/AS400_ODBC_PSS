import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { getConnection } from './db';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const LIB = 'X0250661';

// Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'PSS Backend running' });
});

// Dashboard Summary
app.get('/api/dashboard', async (req, res) => {
  try {
    const conn = await getConnection();

    const todayReq = await conn.query(`
      SELECT COUNT(*) AS TOTAL
      FROM ${LIB}.REQ_HEADER
      WHERE REQ_DATE = CURRENT_DATE
    `) as any[];

    const pendingReq = await conn.query(`
      SELECT COUNT(*) AS TOTAL
      FROM ${LIB}.REQ_HEADER
      WHERE STATUS = 'PENDING'
    `) as any[];

    const lowStock = await conn.query(`
      SELECT COUNT(*) AS TOTAL
      FROM ${LIB}.ITEM_MASTER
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
    res.json({
      todayReq: todayReq[0].TOTAL,
      pendingReq: pendingReq[0].TOTAL,
      lowStock: lowStock[0].TOTAL,
      recentReq,
    });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

// ===== STOCK =====
app.get('/api/stock', async (req, res) => {
  try {
    const conn = await getConnection();
    const result = await conn.query(
      `SELECT * FROM ${LIB}.ITEM_MASTER ORDER BY ITEM_CODE`
    );
    await conn.close();
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

// ===== REQUISITION =====

// GET all
app.get('/api/requisition', async (req, res) => {
  try {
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
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});



// GET single + detail
app.get('/api/requisition/:reqNo', async (req, res) => {
  const { reqNo } = req.params;
  try {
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
    res.json({ header: (header as any[])[0], detail });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

// POST create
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
    const conn = await getConnection();
    await conn.query(`
      UPDATE ${LIB}.REQ_HEADER
      SET STATUS = 'APPROVED', APPROVED_BY = ?
      WHERE REQ_NO = ?
    `, [approvedBy, reqNo]);
    await conn.close();
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

// PATCH issue — ตัด stock
app.patch('/api/requisition/:reqNo/issue', async (req, res) => {
  const { reqNo } = req.params;
  try {
    const conn = await getConnection();
    const items = await conn.query(
      `SELECT ITEM_CODE, QTY_REQ FROM ${LIB}.REQ_DETAIL WHERE REQ_NO = ?`, [reqNo]
    ) as any[];

    for (const item of items) {
      await conn.query(`
        UPDATE ${LIB}.ITEM_MASTER
        SET QTY_ONHAND = QTY_ONHAND - ?
        WHERE ITEM_CODE = ?
      `, [item.QTY_REQ, item.ITEM_CODE]);

      await conn.query(`
        UPDATE ${LIB}.REQ_DETAIL
        SET QTY_ISSUE = QTY_REQ
        WHERE REQ_NO = ? AND ITEM_CODE = ?
      `, [reqNo, item.ITEM_CODE]);
    }

    await conn.query(`
      UPDATE ${LIB}.REQ_HEADER SET STATUS = 'ISSUED' WHERE REQ_NO = ?
    `, [reqNo]);

    await conn.close();
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

// PATCH return — คืน stock
app.patch('/api/requisition/:reqNo/return', async (req, res) => {
  const { reqNo } = req.params;
  try {
    const conn = await getConnection();
    const items = await conn.query(
      `SELECT ITEM_CODE, QTY_ISSUE FROM ${LIB}.REQ_DETAIL WHERE REQ_NO = ?`, [reqNo]
    ) as any[];

    for (const item of items) {
      await conn.query(`
        UPDATE ${LIB}.ITEM_MASTER
        SET QTY_ONHAND = QTY_ONHAND + ?
        WHERE ITEM_CODE = ?
      `, [item.QTY_ISSUE, item.ITEM_CODE]);
    }

    await conn.query(`
      UPDATE ${LIB}.REQ_HEADER SET STATUS = 'RETURNED' WHERE REQ_NO = ?
    `, [reqNo]);

    await conn.close();
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

// ===== VENDOR =====

// GET all
app.get('/api/vendor', async (req, res) => {
  try {
    const conn = await getConnection();
    const result = await conn.query(
      `SELECT * FROM ${LIB}.VENDOR_MASTER ORDER BY VENDOR_CODE`
    );
    await conn.close();
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

// GET single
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

// POST create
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
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

// PUT update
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
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

// DELETE
app.delete('/api/vendor/:vendorCode', async (req, res) => {
  const { vendorCode } = req.params;
  try {
    const conn = await getConnection();
    await conn.query(
      `DELETE FROM ${LIB}.VENDOR_MASTER WHERE VENDOR_CODE = ?`, [vendorCode]
    );
    await conn.close();
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

// ===== PURCHASE ORDER =====

// GET all
app.get('/api/purchase-order', async (req, res) => {
  try {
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
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

// GET single
app.get('/api/purchase-order/:poNo', async (req, res) => {
  const { poNo } = req.params;
  try {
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
    res.json({ header: header[0], detail });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

// POST create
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
    res.json({ success: true, poNo });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

// PATCH approve
app.patch('/api/purchase-order/:poNo/approve', async (req, res) => {
  const { poNo } = req.params;
  try {
    const conn = await getConnection();
    await conn.query(`
      UPDATE ${LIB}.PO_HEADER SET STATUS = 'APPROVED' WHERE PO_NO = ?
    `, [poNo]);
    await conn.close();
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

// ===== RECEIVE =====

// GET all
app.get('/api/receive', async (req, res) => {
  try {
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
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

// POST receive items — บวก stock + อัพเดท PO
app.post('/api/receive', async (req, res) => {
  const { poNo, items } = req.body;
  try {
    const conn = await getConnection();

    for (const item of items) {
      // บวก stock
      await conn.query(`
        UPDATE ${LIB}.ITEM_MASTER
        SET QTY_ONHAND = QTY_ONHAND + ?
        WHERE ITEM_CODE = ?
      `, [item.qtyReceive, item.itemCode]);

      // อัพเดท QTY_RECEIVE ใน PO_DETAIL
      await conn.query(`
        UPDATE ${LIB}.PO_DETAIL
        SET QTY_RECEIVE = QTY_RECEIVE + ?
        WHERE PO_NO = ? AND ITEM_CODE = ?
      `, [item.qtyReceive, poNo, item.itemCode]);
    }

    // อัพเดท PO status → RECEIVED
    await conn.query(`
      UPDATE ${LIB}.PO_HEADER
      SET STATUS = 'RECEIVED'
      WHERE PO_NO = ?
    `, [poNo]);

    await conn.close();
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: String(err) });
  }
});

const PORT = process.env.PORT ?? 4000;
app.listen(PORT, () => {
  console.log(`PSS Backend running on port ${PORT}`);
});