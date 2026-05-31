import { getConnection } from './db';

const LIB = 'X0250661';

// Issue Requisition
export async function issueRequisition(reqNo: string): Promise<void> {
	const conn = await getConnection();
	await conn.query(`CALL ${LIB}.ISSUE_REQ(?)`, [reqNo]);
	await conn.close();
	// Check stock หลัง issue
	await checkAndInsertAlerts(reqNo);
}

// Return Requisition
export async function returnRequisition(reqNo: string): Promise<void> {
	const conn = await getConnection();
	await conn.query(`CALL ${LIB}.RETURN_REQ(?)`, [reqNo]);
	await conn.close();
}

// Approve Requisition
export async function approveRequisition(reqNo: string, approvedBy: string): Promise<void> {
	const conn = await getConnection();
	await conn.query(`CALL ${LIB}.APPROVE_REQ(?, ?)`, [reqNo, approvedBy]);
	await conn.close();
}

// Receive PO
export async function receivePO(
	poNo: string,
	items: { itemCode: string; qtyReceive: number }[]
): Promise<void> {
	const conn = await getConnection();
	for (const item of items) {
		await conn.query(`CALL ${LIB}.RECEIVE_PO(?, ?, ?)`, [
			poNo, item.itemCode, item.qtyReceive,
		]);
	}
	await conn.query(
		`UPDATE ${LIB}.PO_HEADER SET STATUS = 'RECEIVED' WHERE PO_NO = ?`, [poNo]
	);
	await conn.close();
}

// Check stock และ insert alert ถ้าต่ำกว่า minimum
async function checkAndInsertAlerts(reqNo: string): Promise<void> {
	try {
		const conn = await getConnection();

		// ดึง item ที่เพิ่ง issue
		const items = await conn.query(`
      SELECT ITEM_CODE FROM ${LIB}.REQ_DETAIL
      WHERE REQ_NO = ?
    `, [reqNo]) as any[];

		for (const item of items) {
			const stock = await conn.query(`
        SELECT ITEM_CODE, QTY_ONHAND, QTY_MIN
        FROM ${LIB}.ITEM_MASTER
        WHERE ITEM_CODE = ?
        AND QTY_ONHAND < QTY_MIN
      `, [item.ITEM_CODE]) as any[];

			if (stock.length > 0) {
				const s = stock[0];
				await conn.query(`
          INSERT INTO ${LIB}.STOCK_ALERT
            (ITEM_CODE, QTY_ONHAND, QTY_MIN)
          VALUES (?, ?, ?)
        `, [s.ITEM_CODE, s.QTY_ONHAND, s.QTY_MIN]);
			}
		}

		await conn.close();
	} catch (err) {
		console.error('Alert check error:', err);
	}
}