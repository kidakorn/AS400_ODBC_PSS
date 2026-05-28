import Navbar from '@/components/layout/Navbar';

const stocks = [
	{ code: 'ITM001', name: 'กระดาษ A4', unit: 'รีม', qty: 150, min: 50, location: 'A-01' },
	{ code: 'ITM002', name: 'ปากกาลูกลื่น', unit: 'แท่ง', qty: 30, min: 50, location: 'A-02' },
	{ code: 'ITM003', name: 'แฟ้มเอกสาร', unit: 'อัน', qty: 80, min: 20, location: 'B-01' },
	{ code: 'ITM004', name: 'หมึกพิมพ์', unit: 'กล่อง', qty: 10, min: 20, location: 'B-02' },
];

export default function StockPage() {
	return (
		<div>
			<Navbar title="ตรวจสอบ Stock" />
			<div className="p-6">
				<div className="bg-white rounded-xl border border-gray-200">
					<div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center">
						<h3 className="font-semibold text-gray-700">รายการสินค้าทั้งหมด</h3>
						<input
							type="text"
							placeholder="ค้นหาสินค้า..."
							className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm w-64 focus:outline-none focus:ring-2 focus:ring-blue-500"
						/>
					</div>
					<table className="w-full text-sm">
						<thead className="bg-gray-50 text-gray-500">
							<tr>
								<th className="px-6 py-3 text-left">รหัส</th>
								<th className="px-6 py-3 text-left">ชื่อสินค้า</th>
								<th className="px-6 py-3 text-left">หน่วย</th>
								<th className="px-6 py-3 text-right">คงเหลือ</th>
								<th className="px-6 py-3 text-right">ขั้นต่ำ</th>
								<th className="px-6 py-3 text-left">ที่เก็บ</th>
								<th className="px-6 py-3 text-left">สถานะ</th>
							</tr>
						</thead>
						<tbody className="divide-y divide-gray-100">
							{stocks.map((item) => (
								<tr key={item.code} className="hover:bg-gray-50">
									<td className="px-6 py-3 font-medium">{item.code}</td>
									<td className="px-6 py-3">{item.name}</td>
									<td className="px-6 py-3 text-gray-500">{item.unit}</td>
									<td className={`px-6 py-3 text-right font-semibold ${item.qty < item.min ? 'text-red-500' : 'text-green-600'}`}>
										{item.qty}
									</td>
									<td className="px-6 py-3 text-right text-gray-400">{item.min}</td>
									<td className="px-6 py-3">{item.location}</td>
									<td className="px-6 py-3">
										{item.qty < item.min ? (
											<span className="px-2 py-0.5 bg-red-100 text-red-600 rounded-full text-xs">ต่ำกว่าเกณฑ์</span>
										) : (
											<span className="px-2 py-0.5 bg-green-100 text-green-600 rounded-full text-xs">ปกติ</span>
										)}
									</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			</div>
		</div>
	);
}