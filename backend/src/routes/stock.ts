import { Router } from 'express';
import { getConnection } from '../db';

const router = Router();

// GET /api/stock
router.get('/', async (req, res) => {
	try {
		const conn = await getConnection();
		const result = await conn.query(`
      	SELECT 
        ITEM_CODE, ITEM_NAME, UNIT,
        QTY_ONHAND, QTY_MIN, LOCATION
		FROM PSSLIB.ITEM_MASTER
		ORDER BY ITEM_CODE
    `);
		await conn.close();
		res.json(result);
	} catch (err) {
		res.status(500).json({ error: String(err) });
	}
});

export default router;