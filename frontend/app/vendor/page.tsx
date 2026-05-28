const vendors = [
	{ code: 'VND001', name: 'บริษัท A จำกัด', contact: 'คุณสมชาย', phone: '02-xxx-xxxx', items: 12 },
	{ code: 'VND002', name: 'บริษัท B จำกัด', contact: 'คุณสมหญิง', phone: '02-xxx-xxxx', items: 8 },
	{ code: 'VND003', name: 'บริษัท C จำกัด', contact: 'คุณมานะ', phone: '02-xxx-xxxx', items: 25 },
];

export default function VendorPage() {
	return (
		<div className="space-y-4">
			<div className="flex justify-between items-center">
				<h3 className="font-semibold text-gray-700">ข้อมูล Vendor ทั้งหมด</h3>
				<button className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700">
					+ เพิ่ม Vendor
				</button>
			</div>
			<div className="bg-white rounded-xl border border-gray-200">
				<table className="w-full text-sm">
					<thead className="bg-gray-50 text-gray-500">
						<tr>
							<th className="px-6 py-3 text-left">รหัส</th>
							<th className="px-6 py-3 text-left">ชื่อบริษัท</th>
							<th className="px-6 py-3 text-left">ติดต่อ</th>
							<th className="px-6 py-3 text-left">เบอร์โทร</th>
							<th className="px-6 py-3 text-center">สินค้าที่จัดหา</th>
							<th className="px-6 py-3 text-left">Action</th>
						</tr>
					</thead>
					<tbody className="divide-y divide-gray-100">
						{vendors.map((v) => (
							<tr key={v.code} className="hover:bg-gray-50">
								<td className="px-6 py-3 font-medium">{v.code}</td>
								<td className="px-6 py-3">{v.name}</td>
								<td className="px-6 py-3 text-gray-500">{v.contact}</td>
								<td className="px-6 py-3 text-gray-500">{v.phone}</td>
								<td className="px-6 py-3 text-center">{v.items}</td>
								<td className="px-6 py-3">
									<button className="text-xs text-blue-600 hover:underline mr-3">แก้ไข</button>
									<button className="text-xs text-red-500 hover:underline">ลบ</button>
								</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>
		</div>
	);
}