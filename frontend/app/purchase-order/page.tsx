import Badge from '@/components/ui/Badge';

const orders = [
	{ no: 'PO-0001', vendor: 'บริษัท A จำกัด', date: '27/05/2026', total: '15,000', status: 'APPROVED' },
	{ no: 'PO-0002', vendor: 'บริษัท B จำกัด', date: '26/05/2026', total: '8,500', status: 'DRAFT' },
	{ no: 'PO-0003', vendor: 'บริษัท C จำกัด', date: '25/05/2026', total: '32,000', status: 'RECEIVED' },
];

export default function PurchaseOrderPage() {
	return (
		<div className="space-y-4">
			<div className="flex justify-between items-center">
				<h3 className="font-semibold text-gray-700">ใบสั่งซื้อทั้งหมด</h3>
				<button className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700">
					+ สร้าง PO ใหม่
				</button>
			</div>
			<div className="bg-white rounded-xl border border-gray-200">
				<table className="w-full text-sm">
					<thead className="bg-gray-50 text-gray-500">
						<tr>
							<th className="px-6 py-3 text-left">เลขที่ PO</th>
							<th className="px-6 py-3 text-left">Vendor</th>
							<th className="px-6 py-3 text-left">วันที่</th>
							<th className="px-6 py-3 text-right">มูลค่า (บาท)</th>
							<th className="px-6 py-3 text-left">สถานะ</th>
							<th className="px-6 py-3 text-left">Action</th>
						</tr>
					</thead>
					<tbody className="divide-y divide-gray-100">
						{orders.map((o) => (
							<tr key={o.no} className="hover:bg-gray-50">
								<td className="px-6 py-3 font-medium text-blue-600">{o.no}</td>
								<td className="px-6 py-3">{o.vendor}</td>
								<td className="px-6 py-3 text-gray-500">{o.date}</td>
								<td className="px-6 py-3 text-right font-medium">{o.total}</td>
								<td className="px-6 py-3"><Badge status={o.status} /></td>
								<td className="px-6 py-3">
									<button className="text-xs text-blue-600 hover:underline mr-3">ดูรายละเอียด</button>
									{o.status === 'APPROVED' && (
										<button className="text-xs text-green-600 hover:underline">รับของ</button>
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