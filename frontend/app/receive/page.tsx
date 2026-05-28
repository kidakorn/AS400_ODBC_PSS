import Badge from '@/components/ui/Badge';

const receives = [
	{ no: 'RCV-0001', po: 'PO-0001', vendor: 'บริษัท A จำกัด', date: '27/05/2026', status: 'RECEIVED', by: 'สมชาย' },
	{ no: 'RCV-0002', po: 'PO-0003', vendor: 'บริษัท C จำกัด', date: '25/05/2026', status: 'RECEIVED', by: 'มานะ' },
];

export default function ReceivePage() {
	return (
		<div className="space-y-4">
			<div className="flex justify-between items-center">
				<h3 className="font-semibold text-gray-700">รายการรับของเข้า</h3>
				<button className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700">
					+ บันทึกรับของ
				</button>
			</div>
			<div className="bg-white rounded-xl border border-gray-200">
				<table className="w-full text-sm">
					<thead className="bg-gray-50 text-gray-500">
						<tr>
							<th className="px-6 py-3 text-left">เลขที่รับ</th>
							<th className="px-6 py-3 text-left">อ้างอิง PO</th>
							<th className="px-6 py-3 text-left">Vendor</th>
							<th className="px-6 py-3 text-left">วันที่รับ</th>
							<th className="px-6 py-3 text-left">ผู้รับ</th>
							<th className="px-6 py-3 text-left">สถานะ</th>
						</tr>
					</thead>
					<tbody className="divide-y divide-gray-100">
						{receives.map((r) => (
							<tr key={r.no} className="hover:bg-gray-50">
								<td className="px-6 py-3 font-medium text-blue-600">{r.no}</td>
								<td className="px-6 py-3 text-blue-500">{r.po}</td>
								<td className="px-6 py-3">{r.vendor}</td>
								<td className="px-6 py-3 text-gray-500">{r.date}</td>
								<td className="px-6 py-3">{r.by}</td>
								<td className="px-6 py-3"><Badge status={r.status} /></td>
							</tr>
						))}
					</tbody>
				</table>
			</div>
		</div>
	);
}