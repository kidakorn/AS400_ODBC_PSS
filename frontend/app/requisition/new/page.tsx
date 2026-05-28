'use client';

import { useState } from 'react';
import { Trash2, Plus } from 'lucide-react';

type ReqItem = {
	itemCode: string;
	itemName: string;
	unit: string;
	qty: number;
};

const mockItems = [
	{ code: 'ITM001', name: 'กระดาษ A4', unit: 'รีม' },
	{ code: 'ITM002', name: 'ปากกาลูกลื่น', unit: 'แท่ง' },
	{ code: 'ITM003', name: 'แฟ้มเอกสาร', unit: 'อัน' },
	{ code: 'ITM004', name: 'หมึกพิมพ์', unit: 'กล่อง' },
];

export default function NewRequisitionPage() {
	const [items, setItems] = useState<ReqItem[]>([
		{ itemCode: '', itemName: '', unit: '', qty: 1 },
	]);

	const addRow = () => {
		setItems([...items, { itemCode: '', itemName: '', unit: '', qty: 1 }]);
	};

	const removeRow = (index: number) => {
		setItems(items.filter((_, i) => i !== index));
	};

	const handleItemChange = (index: number, code: string) => {
		const found = mockItems.find((i) => i.code === code);
		const updated = [...items];
		updated[index] = {
			...updated[index],
			itemCode: code,
			itemName: found?.name ?? '',
			unit: found?.unit ?? '',
		};
		setItems(updated);
	};

	const handleQtyChange = (index: number, qty: number) => {
		const updated = [...items];
		updated[index].qty = qty;
		setItems(updated);
	};

	return (
		<div className="space-y-6 max-w-4xl">
			<h3 className="font-semibold text-gray-700">สร้างใบเบิกใหม่</h3>

			{/* Header */}
			<div className="bg-white rounded-xl border border-gray-200 p-6">
				<h4 className="text-sm font-semibold text-gray-600 mb-4">ข้อมูลทั่วไป</h4>
				<div className="grid grid-cols-3 gap-4">
					<div>
						<label className="text-xs text-gray-500">เลขที่ใบเบิก</label>
						<input
							type="text"
							value="REQ-AUTO"
							disabled
							className="mt-1 w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-gray-50"
						/>
					</div>
					<div>
						<label className="text-xs text-gray-500">วันที่</label>
						<input
							type="date"
							className="mt-1 w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
						/>
					</div>
					<div>
						<label className="text-xs text-gray-500">แผนก</label>
						<select className="mt-1 w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
							<option>IT</option>
							<option>HR</option>
							<option>Accounting</option>
							<option>Production</option>
							<option>Purchasing</option>
						</select>
					</div>
				</div>
			</div>

			{/* Items */}
			<div className="bg-white rounded-xl border border-gray-200">
				<div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
					<h4 className="text-sm font-semibold text-gray-600">รายการสินค้า</h4>
					<button
						onClick={addRow}
						className="flex items-center gap-1 text-sm text-blue-600 hover:underline"
					>
						<Plus size={14} /> เพิ่มรายการ
					</button>
				</div>
				<table className="w-full text-sm">
					<thead className="bg-gray-50 text-gray-500">
						<tr>
							<th className="px-6 py-3 text-left w-8">#</th>
							<th className="px-6 py-3 text-left">รหัสสินค้า</th>
							<th className="px-6 py-3 text-left">ชื่อสินค้า</th>
							<th className="px-6 py-3 text-left">หน่วย</th>
							<th className="px-6 py-3 text-right">จำนวน</th>
							<th className="px-6 py-3"></th>
						</tr>
					</thead>
					<tbody className="divide-y divide-gray-100">
						{items.map((item, i) => (
							<tr key={i}>
								<td className="px-6 py-3 text-gray-400">{i + 1}</td>
								<td className="px-6 py-3">
									<select
										value={item.itemCode}
										onChange={(e) => handleItemChange(i, e.target.value)}
										className="border border-gray-200 rounded-lg px-2 py-1.5 text-sm w-36 focus:outline-none focus:ring-2 focus:ring-blue-500"
									>
										<option value="">-- เลือก --</option>
										{mockItems.map((m) => (
											<option key={m.code} value={m.code}>{m.code}</option>
										))}
									</select>
								</td>
								<td className="px-6 py-3 text-gray-600">{item.itemName || '-'}</td>
								<td className="px-6 py-3 text-gray-500">{item.unit || '-'}</td>
								<td className="px-6 py-3 text-right">
									<input
										type="number"
										min={1}
										value={item.qty}
										onChange={(e) => handleQtyChange(i, Number(e.target.value))}
										className="border border-gray-200 rounded-lg px-2 py-1.5 text-sm w-20 text-right focus:outline-none focus:ring-2 focus:ring-blue-500"
									/>
								</td>
								<td className="px-6 py-3">
									<button
										onClick={() => removeRow(i)}
										className="text-red-400 hover:text-red-600"
									>
										<Trash2 size={16} />
									</button>
								</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>

			{/* Actions */}
			<div className="flex justify-end gap-3">
				<button className="px-4 py-2 border border-gray-200 text-sm rounded-lg hover:bg-gray-50">
					ยกเลิก
				</button>
				<button className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700">
					บันทึกใบเบิก
				</button>
			</div>
		</div>
	);
}