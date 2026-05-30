import { fetchAPI } from '@/lib/api';
import { ReqHeader } from '@/lib/types';
import Badge from '@/components/ui/Badge';
import Link from 'next/link';

export const revalidate = 30;

export default async function RequisitionPage() {
	let requisitions: ReqHeader[] = [];

	try {
		requisitions = await fetchAPI<ReqHeader[]>('/api/requisition');
	} catch (err) {
		console.error(err);
	}

	return (
		<div className="space-y-4">
			<div className="flex justify-between items-center">
				<h3 className="font-semibold text-gray-700">Requisition List</h3>
				<Link
					href="/requisition/new"
					className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700"
				>
					+ New Requisition
				</Link>
			</div>

			<div className="bg-white rounded-xl border border-gray-200">
				<table className="w-full text-sm">
					<thead className="bg-gray-50 text-gray-500">
						<tr>
							<th className="px-6 py-3 text-left">Req No.</th>
							<th className="px-6 py-3 text-left">Requested By</th>
							<th className="px-6 py-3 text-left">Department</th>
							<th className="px-6 py-3 text-left">Date</th>
							<th className="px-6 py-3 text-center">Items</th>
							<th className="px-6 py-3 text-left">Status</th>
							<th className="px-6 py-3 text-left">Action</th>
						</tr>
					</thead>
					<tbody className="divide-y divide-gray-100">
						{requisitions.length === 0 ? (
							<tr>
								<td colSpan={7} className="px-6 py-8 text-center text-gray-400">
									No data found
								</td>
							</tr>
						) : (
							requisitions.map((r) => (
								<tr key={r.REQ_NO} className="hover:bg-gray-50">
									<td className="px-6 py-3 font-medium text-blue-600">{r.REQ_NO.trim()}</td>
									<td className="px-6 py-3">{r.REQ_BY.trim()}</td>
									<td className="px-6 py-3">{r.DEPT.trim()}</td>
									<td className="px-6 py-3 text-gray-500">{String(r.REQ_DATE).slice(0, 10)}</td>
									<td className="px-6 py-3 text-center">{r.ITEM_COUNT}</td>
									<td className="px-6 py-3"><Badge status={r.STATUS.trim()} /></td>
									<td className="px-6 py-3 flex gap-2">
										<Link href={`/requisition/${r.REQ_NO.trim()}`} className="text-xs text-blue-600 hover:underline">
											View
										</Link>
										{r.STATUS.trim() === 'PENDING' && (
											<button className="text-xs text-green-600 hover:underline">Approve</button>
										)}
										{r.STATUS.trim() === 'APPROVED' && (
											<button className="text-xs text-orange-600 hover:underline">Issue</button>
										)}
										{r.STATUS.trim() === 'ISSUED' && (
											<button className="text-xs text-gray-500 hover:underline">Return</button>
										)}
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