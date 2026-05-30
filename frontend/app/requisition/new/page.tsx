/* eslint-disable @typescript-eslint/no-unused-vars */
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Trash2, Plus } from 'lucide-react';
import { fetchAPI } from '@/lib/api';
import { ItemMaster } from '@/lib/types';

type ReqItem = {
	itemCode: string;
	itemName: string;
	unit: string;
	qty: number;
};

export default function NewRequisitionPage() {
	const router = useRouter();
	const [items, setItems] = useState<ReqItem[]>([
		{ itemCode: '', itemName: '', unit: '', qty: 1 },
	]);
	const [itemMaster, setItemMaster] = useState<ItemMaster[]>([]);
	const [reqBy, setReqBy] = useState('');
	const [dept, setDept] = useState('IT');
	const [reqDate, setReqDate] = useState(new Date().toISOString().slice(0, 10));
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState('');

	useEffect(() => {
		fetchAPI<ItemMaster[]>('/api/stock').then(setItemMaster).catch(console.error);
	}, []);

	const addRow = () => {
		setItems([...items, { itemCode: '', itemName: '', unit: '', qty: 1 }]);
	};

	const removeRow = (index: number) => {
		setItems(items.filter((_, i) => i !== index));
	};

	const handleItemChange = (index: number, code: string) => {
		const found = itemMaster.find((i) => i.ITEM_CODE.trim() === code);
		const updated = [...items];
		updated[index] = {
			...updated[index],
			itemCode: code,
			itemName: found?.ITEM_NAME.trim() ?? '',
			unit: found?.UNIT.trim() ?? '',
		};
		setItems(updated);
	};

	const handleQtyChange = (index: number, qty: number) => {
		const updated = [...items];
		updated[index].qty = qty;
		setItems(updated);
	};

	const handleSubmit = async () => {
		if (!reqBy) return setError('Please enter requested by');
		if (items.some((i) => !i.itemCode)) return setError('Please select all items');

		setLoading(true);
		setError('');

		try {
			const reqNo = `REQ-${Date.now().toString().slice(-6)}`;
			await fetchAPI('/api/requisition', {
				method: 'POST',
				body: JSON.stringify({
					reqNo,
					reqDate,
					reqBy,
					dept,
					items: items.map((i) => ({ itemCode: i.itemCode, qty: i.qty })),
				}),
			});
			router.push('/requisition');
		} catch (err) {
			setError('Failed to create requisition');
		} finally {
			setLoading(false);
		}
	};

	return (
		<div className="space-y-6 max-w-4xl">
			<h3 className="font-semibold text-gray-700">New Requisition</h3>

			{error && (
				<div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-lg">
					{error}
				</div>
			)}

			{/* Header */}
			<div className="bg-white rounded-xl border border-gray-200 p-6">
				<h4 className="text-sm font-semibold text-gray-600 mb-4">General Info</h4>
				<div className="grid grid-cols-3 gap-4">
					<div>
						<label className="text-xs text-gray-500">Req No.</label>
						<input
							type="text"
							value="AUTO GENERATE"
							disabled
							className="mt-1 w-full border border-gray-200 rounded-lg px-3 py-2 text-sm bg-gray-50 text-gray-400"
						/>
					</div>
					<div>
						<label className="text-xs text-gray-500">Date</label>
						<input
							type="date"
							value={reqDate}
							onChange={(e) => setReqDate(e.target.value)}
							className="mt-1 w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
						/>
					</div>
					<div>
						<label className="text-xs text-gray-500">Requested By</label>
						<input
							type="text"
							value={reqBy}
							onChange={(e) => setReqBy(e.target.value)}
							placeholder="Your name"
							className="mt-1 w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
						/>
					</div>
					<div>
						<label className="text-xs text-gray-500">Department</label>
						<select
							value={dept}
							onChange={(e) => setDept(e.target.value)}
							className="mt-1 w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
						>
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
					<h4 className="text-sm font-semibold text-gray-600">Items</h4>
					<button
						onClick={addRow}
						className="flex items-center gap-1 text-sm text-blue-600 hover:underline"
					>
						<Plus size={14} /> Add Row
					</button>
				</div>
				<table className="w-full text-sm">
					<thead className="bg-gray-50 text-gray-500">
						<tr>
							<th className="px-6 py-3 text-left w-8">#</th>
							<th className="px-6 py-3 text-left">Item Code</th>
							<th className="px-6 py-3 text-left">Item Name</th>
							<th className="px-6 py-3 text-left">Unit</th>
							<th className="px-6 py-3 text-right">Qty</th>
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
										<option value="">-- Select --</option>
										{itemMaster.map((m) => (
											<option key={m.ITEM_CODE} value={m.ITEM_CODE.trim()}>
												{m.ITEM_CODE.trim()}
											</option>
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
				<button
					onClick={() => router.push('/requisition')}
					className="px-4 py-2 border border-gray-200 text-sm rounded-lg hover:bg-gray-50"
				>
					Cancel
				</button>
				<button
					onClick={handleSubmit}
					disabled={loading}
					className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 disabled:opacity-50"
				>
					{loading ? 'Saving...' : 'Save Requisition'}
				</button>
			</div>
		</div>
	);
}