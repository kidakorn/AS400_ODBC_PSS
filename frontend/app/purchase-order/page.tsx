import { fetchAPI } from '@/lib/api';
import { POHeader } from '@/lib/types';
import Badge from '@/components/ui/Badge';
import Link from 'next/link';

export const revalidate = 30;

export default async function PurchaseOrderPage() {
	let orders: POHeader[] = [];

	try {
		orders = await fetchAPI<POHeader[]>('/api/purchase-order');
	} catch (err) {
		console.error(err);
	}

	return (
		<div className="space-y-4">
			<div className="flex justify-between items-center">
				<h3 className="font-semibold text-gray-700">Purchase Order</h3>
				<Link
					href="/purchase-order/new"
					className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700"
				>
					+ New PO
				</Link>
			</div>

			<div className="bg-white rounded-xl border border-gray-200">
				<table className="w-full text-sm">
					<thead className="bg-gray-50 text-gray-500">
						<tr>
							<th className="px-6 py-3 text-left">PO No.</th>
							<th className="px-6 py-3 text-left">Vendor</th>
							<th className="px-6 py-3 text-left">Date</th>
							<th className="px-6 py-3 text-center">Items</th>
							<th className="px-6 py-3 text-right">Total Amount</th>
							<th className="px-6 py-3 text-left">Status</th>
							<th className="px-6 py-3 text-left">Action</th>
						</tr>
					</thead>
					<tbody className="divide-y divide-gray-100">
						{orders.length === 0 ? (
							<tr>
								<td colSpan={7} className="px-6 py-8 text-center text-gray-400">
									No data found
								</td>
							</tr>
						) : (
							orders.map((o) => (
								<tr key={o.PO_NO} className="hover:bg-gray-50">
									<td className="px-6 py-3 font-medium text-blue-600">{o.PO_NO.trim()}</td>
									<td className="px-6 py-3">{o.VENDOR_NAME.trim()}</td>
									<td className="px-6 py-3 text-gray-500">{String(o.PO_DATE).slice(0, 10)}</td>
									<td className="px-6 py-3 text-center">{o.ITEM_COUNT}</td>
									<td className="px-6 py-3 text-right font-medium">
										{Number(o.TOTAL_AMT).toLocaleString()}
									</td>
									<td className="px-6 py-3"><Badge status={o.STATUS.trim()} /></td>
									<td className="px-6 py-3">
										<Link
											href={`/purchase-order/${o.PO_NO.trim()}`}
											className="text-xs text-blue-600 hover:underline"
										>
											View
										</Link>
									</td>
								</tr>
							))
						)}
					</tbody>
				</table>
			</div>
		</div>
	);
}