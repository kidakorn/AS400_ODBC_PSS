import { fetchAPI } from '@/lib/api';
import { Dashboard } from '@/lib/types';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Link from 'next/link';

export const revalidate = 30;

export default async function DashboardPage() {
	let data: Dashboard = {
		todayReq: 0,
		pendingReq: 0,
		lowStock: 0,
		recentReq: [],
	};

	try {
		data = await fetchAPI<Dashboard>('/api/dashboard');
	} catch (err) {
		console.error(err);
	}

	return (
		<div className="space-y-6">
			{/* Summary Cards */}
			<div className="grid grid-cols-3 gap-4">
				<Card title="Today Requisition" value={data.todayReq} sub="requests" color="blue" />
				<Card title="Pending Approval" value={data.pendingReq} sub="requests" color="yellow" />
				<Card title="Low Stock Items" value={data.lowStock} sub="items" color="red" />
			</div>

			{/* Recent Requisitions */}
			<div className="bg-white rounded-xl border border-gray-200">
				<div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
					<h3 className="font-semibold text-gray-700">Recent Requisitions</h3>
					<Link href="/requisition" className="text-sm text-blue-600 hover:underline">
						View all
					</Link>
				</div>
				<table className="w-full text-sm">
					<thead className="bg-gray-50 text-gray-500">
						<tr>
							<th className="px-6 py-3 text-left">Req No.</th>
							<th className="px-6 py-3 text-left">Requested By</th>
							<th className="px-6 py-3 text-left">Department</th>
							<th className="px-6 py-3 text-left">Date</th>
							<th className="px-6 py-3 text-left">Status</th>
						</tr>
					</thead>
					<tbody className="divide-y divide-gray-100">
						{data.recentReq.length === 0 ? (
							<tr>
								<td colSpan={5} className="px-6 py-8 text-center text-gray-400">
									No data found
								</td>
							</tr>
						) : (
							data.recentReq.map((r) => (
								<tr key={r.REQ_NO} className="hover:bg-gray-50">
									<td className="px-6 py-3 font-medium text-blue-600">
										<Link href={`/requisition/${r.REQ_NO.trim()}`}>
											{r.REQ_NO.trim()}
										</Link>
									</td>
									<td className="px-6 py-3">{r.REQ_BY.trim()}</td>
									<td className="px-6 py-3">{r.DEPT.trim()}</td>
									<td className="px-6 py-3 text-gray-500">{String(r.REQ_DATE).slice(0, 10)}</td>
									<td className="px-6 py-3"><Badge status={r.STATUS.trim()} /></td>
								</tr>
							))
						)}
					</tbody>
				</table>
			</div>
		</div>
	);
}