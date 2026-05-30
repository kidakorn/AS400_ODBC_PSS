/* eslint-disable @typescript-eslint/no-unused-vars */
'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { fetchAPI } from '@/lib/api';
import { PODetail, POHeader } from '@/lib/types';
import { ArrowLeft } from 'lucide-react';

type ReceiveItem = PODetail & { qtyReceive: number };

export default function NewReceivePage() {
	const router = useRouter();
	const searchParams = useSearchParams();
	const poNo = searchParams.get('poNo') ?? '';

	const [header, setHeader] = useState<POHeader | null>(null);
	const [items, setItems] = useState<ReceiveItem[]>([]);
	const [loading, setLoading] = useState(true);
	const [submitting, setSubmitting] = useState(false);
	const [error, setError] = useState('');

	useEffect(() => {
		if (!poNo) return;
		fetchAPI<{ header: POHeader; detail: PODetail[] }>(
			`/api/purchase-order/${poNo}`
		).then((data) => {
			setHeader(data.header);
			setItems(data.detail.map((d) => ({ ...d, qtyReceive: d.QTY_ORDER - d.QTY_RECEIVE })));
		}).catch(console.error)
			.finally(() => setLoading(false));
	}, [poNo]);

	const handleSubmit = async () => {
		if (items.some((i) => i.qtyReceive < 0)) {
			return setError('Qty receive cannot be negative');
		}
		setSubmitting(true);
		setError('');
		try {
			await fetchAPI('/api/receive', {
				method: 'POST',
				body: JSON.stringify({
					poNo,
					items: items.map((i) => ({
						itemCode: i.ITEM_CODE.trim(),
						qtyReceive: i.qtyReceive,
					})),
				}),
			});
			router.push('/receive');
		} catch (err) {
			setError('Failed to receive items');
		} finally {
			setSubmitting(false);
		}
	};

	if (loading) return <div className="p-6 text-gray-400">Loading...</div>;
	if (!header) return <div className="p-6 text-gray-400">PO not found</div>;

	return (
		<div className="space-y-6 max-w-4xl">
			<button
				onClick={() => router.push('/receive')}
				className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700"
			>
				<ArrowLeft size={16} /> Back to Receive
			</button>

			<h3 className="font-semibold text-gray-700">
				Receive Items — {header.PO_NO.trim()}
			</h3>

			{error && (
				<div className="bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-lg">
					{error}
				</div>
			)}

			{/* PO Info */}
			<div className="bg-white rounded-xl border border-gray-200 p-6">
				<div className="grid grid-cols-3 gap-6">
					<div>
						<p className="text-xs text-gray-400">PO No.</p>
						<p className="text-sm font-medium mt-1">{header.PO_NO.trim()}</p>
					</div>
					<div>
						<p className="text-xs text-gray-400">Vendor</p>
						<p className="text-sm font-medium mt-1">{header.VENDOR_NAME.trim()}</p>
					</div>
					<div>
						<p className="text-xs text-gray-400">PO Date</p>
						<p className="text-sm font-medium mt-1">{String(header.PO_DATE).slice(0, 10)}</p>
					</div>
				</div>
			</div>

			{/* Items */}
			<div className="bg-white rounded-xl border border-gray-200">
				<div className="px-6 py-4 border-b border-gray-100">
					<h4 className="text-sm font-semibold text-gray-600">Items to Receive</h4>
				</div>
				<table className="w-full text-sm">
					<thead className="bg-gray-50 text-gray-500">
						<tr>
							<th className="px-6 py-3 text-left">#</th>
							<th className="px-6 py-3 text-left">Code</th>
							<th className="px-6 py-3 text-left">Item Name</th>
							<th className="px-6 py-3 text-left">Unit</th>
							<th className="px-6 py-3 text-right">Qty Order</th>
							<th className="px-6 py-3 text-right">Qty Received</th>
							<th className="px-6 py-3 text-right">Qty to Receive</th>
						</tr>
					</thead>
					<tbody className="divide-y divide-gray-100">
						{items.map((item, i) => (
							<tr key={item.LINE_NO} className="hover:bg-gray-50">
								<td className="px-6 py-3 text-gray-400">{item.LINE_NO}</td>
								<td className="px-6 py-3 font-medium">{item.ITEM_CODE.trim()}</td>
								<td className="px-6 py-3">{item.ITEM_NAME.trim()}</td>
								<td className="px-6 py-3 text-gray-500">{item.UNIT.trim()}</td>
								<td className="px-6 py-3 text-right">{item.QTY_ORDER}</td>
								<td className="px-6 py-3 text-right text-gray-400">{item.QTY_RECEIVE}</td>
								<td className="px-6 py-3 text-right">
									<input
										type="number"
										min={0}
										max={item.QTY_ORDER - item.QTY_RECEIVE}
										value={item.qtyReceive}
										onChange={(e) => {
											const updated = [...items];
											updated[i].qtyReceive = Number(e.target.value);
											setItems(updated);
										}}
										className="border border-gray-200 rounded-lg px-2 py-1.5 text-sm w-24 text-right focus:outline-none focus:ring-2 focus:ring-blue-500"
									/>
								</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>

			{/* Actions */}
			<div className="flex justify-end gap-3">
				<button
					onClick={() => router.push('/receive')}
					className="px-4 py-2 border border-gray-200 text-sm rounded-lg hover:bg-gray-50"
				>
					Cancel
				</button>
				<button
					onClick={handleSubmit}
					disabled={submitting}
					className="px-4 py-2 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 disabled:opacity-50"
				>
					{submitting ? 'Saving...' : 'Confirm Receive'}
				</button>
			</div>
		</div>
	);
}