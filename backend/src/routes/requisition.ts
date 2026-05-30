import { Router } from 'express';
import { getConnection } from '../db';

const router = Router();

// GET /api/requisition
router.get('/', async (req, res) => {
	try {
		const conn = await getConnection();
		const result = await conn.query(`
      SELECT 
        H.REQ_NO, H.REQ_DATE, H.REQ_BY,
        H.DEPT, H.STATUS, H.APPROVED_BY,
        COUNT(D.LINE_NO) AS ITEM_COUNT
      FROM PSSLIB.REQ_HEADER H
      LEFT JOIN PSSLIB.REQ_DETAIL D ON H.REQ_NO = D.REQ_NO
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

// POST /api/requisition
router.post('/', async (req, res) => {
	const { reqNo, reqDate, reqBy, dept, items } = req.body;
	try {
		const conn = await getConnection();

		// Insert Header
		await conn.query(`
      INSERT INTO PSSLIB.REQ_HEADER 
        (REQ_NO, REQ_DATE, REQ_BY, DEPT, STATUS)
      VALUES (?, ?, ?, ?, 'PENDING')
    `, [reqNo, reqDate, reqBy, dept]);

		// Insert Detail
		for (let i = 0; i < items.length; i++) {
			const { itemCode, qty } = items[i];
			await conn.query(`
        INSERT INTO PSSLIB.REQ_DETAIL
          (REQ_NO, LINE_NO, ITEM_CODE, QTY_REQ)
        VALUES (?, ?, ?, ?)
      `, [reqNo, i + 1, itemCode, qty]);
		}

		await conn.close();
		res.json({ success: true, reqNo });
	} catch (err) {
		res.status(500).json({ error: String(err) });
	}
});

// PATCH /api/requisition/:reqNo/approve
router.patch('/:reqNo/approve', async (req, res) => {
	const { reqNo } = req.params;
	const { approvedBy } = req.body;
	try {
		const conn = await getConnection();
		await conn.query(`
      UPDATE PSSLIB.REQ_HEADER
      SET STATUS = 'APPROVED', APPROVED_BY = ?
      WHERE REQ_NO = ?
    `, [approvedBy, reqNo]);
		await conn.close();
		res.json({ success: true });
	} catch (err) {
		res.status(500).json({ error: String(err) });
	}
});

// PATCH /api/requisition/:reqNo/issue
router.patch('/:reqNo/issue', async (req, res) => {
	const { reqNo } = req.params;
	try {
		const conn = await getConnection();

		// ดึงรายการที่จะตัด stock
		const items = await conn.query(`
      SELECT ITEM_CODE, QTY_REQ
      FROM PSSLIB.REQ_DETAIL
      WHERE REQ_NO = ?
    `, [reqNo]) as any[];

		// ตัด stock ทีละรายการ
		for (const item of items) {
			await conn.query(`
        UPDATE PSSLIB.ITEM_MASTER
        SET QTY_ONHAND = QTY_ONHAND - ?
        WHERE ITEM_CODE = ?
      `, [item.QTY_REQ, item.ITEM_CODE]);
		}

		// อัพเดทสถานะ
		await conn.query(`
      UPDATE PSSLIB.REQ_HEADER
      SET STATUS = 'ISSUED'
      WHERE REQ_NO = ?
    `, [reqNo]);

		await conn.close();
		res.json({ success: true });
	} catch (err) {
		res.status(500).json({ error: String(err) });
	}
});

export default router;