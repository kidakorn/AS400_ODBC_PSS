import Navbar from '@/components/layout/Navbar';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';

const recentRequisitions = [
	{ no: 'REQ-0001', by: 'สมชาย', dept: 'IT', status: 'PENDING', date: '27/05/2026' },
	{ no: 'REQ-0002', by: 'สมหญิง', dept: 'HR', status: 'APPROVED', date: '27/05/2026' },
	{ no: 'REQ-0003', by: 'มานะ', dept: 'Production', status: 'ISSUED', date: '26/05/2026' },
];

export default function DashboardPage() {
	return (
		<div>
			<Navbar title="Dashboard" />
			<div className="p-6 space-y-6">
				{/* Summary Cards */}
				<div className="grid grid-cols-4 gap-4">
					<Card title="ใบเบิกวันนี้" value={12} sub="รายการ" color="blue" />
					<Card title="รออนุมัติ" value={3} sub="รายการ" color="yellow" />
					<Card title="Stock ต่ำกว่าเกณฑ์" value={5} sub="รายการ" color="red" />
					<Card title="PO ที่ยังค้างอยู่" value={8} sub="รายการ" color="green" />
				</div>

				{/* Recent Requisitions */}
				<div className="bg-white rounded-xl border border-gray-200">
					<div className="px-6 py-4 border-b border-gray-100">
						<h3 className="font-semibold text-gray-700">ใบเบิกล่าสุด</h3>
					</div>
					<table className="w-full text-sm">
						<thead className="bg-gray-50 text-gray-500">
							<tr>
								<th className="px-6 py-3 text-left">เลขที่</th>
								<th className="px-6 py-3 text-left">ผู้เบิก</th>
								<th className="px-6 py-3 text-left">แผนก</th>
								<th className="px-6 py-3 text-left">วันที่</th>
								<th className="px-6 py-3 text-left">สถานะ</th>
							</tr>
						</thead>
						<tbody className="divide-y divide-gray-100">
							{recentRequisitions.map((r) => (
								<tr key={r.no} className="hover:bg-gray-50">
									<td className="px-6 py-3 font-medium text-blue-600">{r.no}</td>
									<td className="px-6 py-3">{r.by}</td>
									<td className="px-6 py-3">{r.dept}</td>
									<td className="px-6 py-3 text-gray-500">{r.date}</td>
									<td className="px-6 py-3"><Badge status={r.status} /></td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			</div>
		</div>
	);
}