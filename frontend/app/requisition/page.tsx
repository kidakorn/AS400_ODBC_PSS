import Badge from '@/components/ui/Badge';
import Link from 'next/link';

const requisitions = [
	{ no: 'REQ-0001', by: 'สมชาย', dept: 'IT', date: '27/05/2026', status: 'PENDING', items: 3 },
	{ no: 'REQ-0002', by: 'สมหญิง', dept: 'HR', date: '27/05/2026', status: 'APPROVED', items: 1 },
	{ no: 'REQ-0003', by: 'มานะ', dept: 'Production', date: '26/05/2026', status: 'ISSUED', items: 5 },
	{ no: 'REQ-0004', by: 'วิไล', dept: 'Accounting', date: '25/05/2026', status: 'RETURNED', items: 2 },
];

export default function RequisitionPage() {
	return (
		<div className="space-y-4">
			<div className="flex justify-between items-center">
				<h3 className="font-semibold text-gray-700">รายการใบเบิกทั้งหมด</h3>
				<Link
					href="/requisition/new"
					className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700"
				>
					+ สร้างใบเบิกใหม่
				</Link>
			</div>

			<div className="bg-white rounded-xl border border-gray-200">
				<table className="w-full text-sm">
					<thead className="bg-gray-50 text-gray-500">
						<tr>
							<th className="px-6 py-3 text-left">เลขที่</th>
							<th className="px-6 py-3 text-left">ผู้เบิก</th>
							<th className="px-6 py-3 text-left">แผนก</th>
							<th className="px-6 py-3 text-left">วันที่</th>
							<th className="px-6 py-3 text-center">จำนวนรายการ</th>
							<th className="px-6 py-3 text-left">สถานะ</th>
							<th className="px-6 py-3 text-left">Action</th>
						</tr>
					</thead>
					<tbody className="divide-y divide-gray-100">
						{requisitions.map((r) => (
							<tr key={r.no} className="hover:bg-gray-50">
								<td className="px-6 py-3 font-medium text-blue-600">{r.no}</td>
								<td className="px-6 py-3">{r.by}</td>
								<td className="px-6 py-3">{r.dept}</td>
								<td className="px-6 py-3 text-gray-500">{r.date}</td>
								<td className="px-6 py-3 text-center">{r.items}</td>
								<td className="px-6 py-3"><Badge status={r.status} /></td>
								<td className="px-6 py-3">
									<button className="text-xs text-blue-600 hover:underline mr-3">ดูรายละเอียด</button>
									{r.status === 'PENDING' && (
										<button className="text-xs text-green-600 hover:underline">อนุมัติ</button>
									)}
									{r.status === 'APPROVED' && (
										<button className="text-xs text-orange-600 hover:underline">จ่ายของ</button>
									)}
									{r.status === 'ISSUED' && (
										<button className="text-xs text-gray-500 hover:underline">คืนของ</button>
									)}
								</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>
		</div>
	);
}