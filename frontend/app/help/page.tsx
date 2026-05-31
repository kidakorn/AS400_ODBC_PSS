import { BookOpen, Package, ClipboardList, ShoppingCart, Truck, Users, LayoutDashboard } from 'lucide-react';

type Step = {
	step: number;
	title: string;
	description: string;
};

type Module = {
	id: string;
	title: string;
	icon: React.ReactNode;
	description: string;
	steps: Step[];
	tips?: string[];
};

const modules: Module[] = [
	{
		id: 'dashboard',
		title: 'Dashboard',
		icon: <LayoutDashboard size={20} />,
		description: 'Overview ของระบบทั้งหมด แสดงสรุปข้อมูลสำคัญ',
		steps: [
			{ step: 1, title: 'Today Requisition', description: 'จำนวนใบเบิกที่สร้างวันนี้' },
			{ step: 2, title: 'Pending Approval', description: 'จำนวนใบเบิกที่รออนุมัติ กดดูรายละเอียดได้ที่ Requisition' },
			{ step: 3, title: 'Low Stock Items', description: 'สินค้าที่ stock ต่ำกว่า minimum กดดูได้ที่ Stock' },
			{ step: 4, title: 'Stock Alerts', description: 'แสดง item ที่ stock ต่ำกว่าเกณฑ์ที่กำหนดไว้' },
		],
		tips: ['Dashboard refresh ทุก 30 วินาทีอัตโนมัติ'],
	},
	{
		id: 'stock',
		title: 'Stock',
		icon: <Package size={20} />,
		description: 'ตรวจสอบยอดสินค้าคงคลังทั้งหมด',
		steps: [
			{ step: 1, title: 'เปิดหน้า Stock', description: 'คลิก Stock ในเมนูซ้าย จะเห็นรายการสินค้าทั้งหมด' },
			{ step: 2, title: 'ดูยอดคงเหลือ', description: 'คอลัมน์ On Hand = ยอดคงเหลือปัจจุบัน, Min Qty = ยอดขั้นต่ำ' },
			{ step: 3, title: 'ดูสถานะ', description: 'Normal = ปกติ (สีเขียว), Low Stock = ต่ำกว่าเกณฑ์ (สีแดง)' },
			{ step: 4, title: 'ค้นหาสินค้า', description: 'พิมพ์ชื่อหรือรหัสสินค้าในช่อง Search' },
		],
		tips: [
			'ยอด stock จะอัพเดทอัตโนมัติเมื่อมีการ Issue หรือ Receive',
			'สินค้าสีแดงหมายถึงต้องสั่งซื้อเพิ่ม',
		],
	},
	{
		id: 'requisition',
		title: 'Requisition (เบิกของ)',
		icon: <ClipboardList size={20} />,
		description: 'สร้างและจัดการใบเบิกสินค้า',
		steps: [
			{ step: 1, title: 'สร้างใบเบิก', description: 'คลิก "+ New Requisition" กรอกชื่อผู้เบิก แผนก และเลือกสินค้าพร้อมจำนวน' },
			{ step: 2, title: 'บันทึกใบเบิก', description: 'กด "Save Requisition" ระบบจะสร้างเลขที่ใบเบิกอัตโนมัติ สถานะจะเป็น Pending' },
			{ step: 3, title: 'อนุมัติใบเบิก', description: 'เปิดใบเบิกที่ต้องการ กดปุ่ม "Approve" สถานะจะเปลี่ยนเป็น Approved' },
			{ step: 4, title: 'จ่ายของ (Issue)', description: 'หลัง Approve แล้ว กด "Issue Items" ระบบจะตัด stock อัตโนมัติ สถานะเป็น Issued' },
			{ step: 5, title: 'คืนของ (Return)', description: 'ถ้าของยังไม่ได้เอาไปใช้ กด "Return Items" ระบบจะบวก stock กลับ สถานะเป็น Returned' },
		],
		tips: [
			'ต้อง Approve ก่อนเสมอถึงจะ Issue ได้',
			'Return ได้เฉพาะใบที่สถานะ Issued เท่านั้น',
			'เลขใบเบิกสร้างอัตโนมัติ ไม่ต้องกรอกเอง',
		],
	},
	{
		id: 'purchase-order',
		title: 'Purchase Order (ใบสั่งซื้อ)',
		icon: <ShoppingCart size={20} />,
		description: 'สร้างและจัดการใบสั่งซื้อสินค้าจาก Vendor',
		steps: [
			{ step: 1, title: 'สร้าง PO ใหม่', description: 'คลิก "+ New PO" เลือก Vendor วันที่ และเพิ่มรายการสินค้าพร้อมราคา' },
			{ step: 2, title: 'บันทึก PO', description: 'กด "Save PO" ระบบจะคำนวณ Total Amount อัตโนมัติ สถานะเป็น Draft' },
			{ step: 3, title: 'อนุมัติ PO', description: 'เปิด PO ที่ต้องการ กด "Approve PO" สถานะจะเปลี่ยนเป็น Approved' },
			{ step: 4, title: 'รับของ', description: 'หลัง Approve แล้ว กด "Receive Items" จะพาไปหน้า Receive โดยอัตโนมัติ' },
		],
		tips: [
			'ต้องมี Vendor ในระบบก่อนถึงจะสร้าง PO ได้',
			'Total Amount คำนวณจาก Qty × Unit Price',
		],
	},
	{
		id: 'receive',
		title: 'Receive (รับของเข้า)',
		icon: <Truck size={20} />,
		description: 'บันทึกการรับสินค้าเข้าคลังจาก PO ที่ Approved',
		steps: [
			{ step: 1, title: 'เปิดหน้า Receive', description: 'จะเห็นรายการ PO ที่สถานะ Approved ที่รอรับของอยู่' },
			{ step: 2, title: 'กด Receive', description: 'คลิก "Receive" ที่ PO ที่ต้องการ หรือเปิด PO Detail แล้วกด "Receive Items"' },
			{ step: 3, title: 'กรอกจำนวนที่รับจริง', description: 'ระบบแสดงจำนวนที่สั่งไว้ กรอกจำนวนที่รับจริงในช่อง "Qty to Receive"' },
			{ step: 4, title: 'ยืนยันรับของ', description: 'กด "Confirm Receive" ระบบจะบวก stock เข้า ITEM_MASTER อัตโนมัติ PO สถานะเป็น Received' },
		],
		tips: [
			'รับของได้ไม่เกินจำนวนที่สั่งไว้ใน PO',
			'หลัง Receive แล้ว stock จะเพิ่มขึ้นทันที',
		],
	},
	{
		id: 'vendor',
		title: 'Vendor',
		icon: <Users size={20} />,
		description: 'จัดการข้อมูล Supplier / Vendor',
		steps: [
			{ step: 1, title: 'เพิ่ม Vendor ใหม่', description: 'คลิก "+ Add Vendor" กรอกรหัส ชื่อบริษัท ผู้ติดต่อ เบอร์โทร และ Email' },
			{ step: 2, title: 'แก้ไข Vendor', description: 'คลิกไอคอนดินสอ ✏️ แก้ไขข้อมูลแล้วกด Save' },
			{ step: 3, title: 'ลบ Vendor', description: 'คลิกไอคอนถังขยะ 🗑️ ยืนยันการลบ' },
		],
		tips: [
			'รหัส Vendor ไม่สามารถแก้ไขได้หลังบันทึกแล้ว',
			'ต้องมี Vendor ก่อนถึงจะสร้าง PO ได้',
		],
	},
];

export default function HelpPage() {
	return (
		<div className="space-y-6 max-w-4xl">
			{/* Header */}
			<div className="bg-blue-600 rounded-xl p-6 text-white">
				<div className="flex items-center gap-3">
					<BookOpen size={28} />
					<div>
						<h2 className="text-xl font-bold">PSS Help Guide</h2>
						<p className="text-blue-100 text-sm mt-1">
							คู่มือการใช้งาน Purchase System — Step by Step
						</p>
					</div>
				</div>
			</div>

			{/* Flow Overview */}
			<div className="bg-white rounded-xl border border-gray-200 p-6">
				<h3 className="font-semibold text-gray-700 mb-4">ภาพรวม Flow การทำงาน</h3>
				<div className="flex items-center gap-2 flex-wrap">
					{[
						{ label: 'สร้างใบเบิก', color: 'bg-blue-100 text-blue-700' },
						{ label: '→', color: 'text-gray-400' },
						{ label: 'Pending', color: 'bg-yellow-100 text-yellow-700' },
						{ label: '→', color: 'text-gray-400' },
						{ label: 'Approved', color: 'bg-blue-100 text-blue-700' },
						{ label: '→', color: 'text-gray-400' },
						{ label: 'Issued', color: 'bg-green-100 text-green-700' },
						{ label: '→', color: 'text-gray-400' },
						{ label: 'Returned (ถ้าคืน)', color: 'bg-gray-100 text-gray-600' },
					].map((item, i) => (
						<span key={i} className={`px-3 py-1 rounded-full text-sm font-medium ${item.color}`}>
							{item.label}
						</span>
					))}
				</div>

				<div className="flex items-center gap-2 flex-wrap mt-3">
					{[
						{ label: 'สร้าง PO', color: 'bg-blue-100 text-blue-700' },
						{ label: '→', color: 'text-gray-400' },
						{ label: 'Draft', color: 'bg-gray-100 text-gray-600' },
						{ label: '→', color: 'text-gray-400' },
						{ label: 'Approved', color: 'bg-blue-100 text-blue-700' },
						{ label: '→', color: 'text-gray-400' },
						{ label: 'Received', color: 'bg-green-100 text-green-700' },
					].map((item, i) => (
						<span key={i} className={`px-3 py-1 rounded-full text-sm font-medium ${item.color}`}>
							{item.label}
						</span>
					))}
				</div>
			</div>

			{/* Modules */}
			{modules.map((mod) => (
				<div key={mod.id} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
					{/* Module Header */}
					<div className="px-6 py-4 bg-gray-50 border-b border-gray-100 flex items-center gap-3">
						<div className="w-8 h-8 bg-blue-600 text-white rounded-lg flex items-center justify-center">
							{mod.icon}
						</div>
						<div>
							<h3 className="font-semibold text-gray-800">{mod.title}</h3>
							<p className="text-xs text-gray-500 mt-0.5">{mod.description}</p>
						</div>
					</div>

					{/* Steps */}
					<div className="p-6 space-y-4">
						{mod.steps.map((s) => (
							<div key={s.step} className="flex gap-4">
								<div className="w-7 h-7 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
									{s.step}
								</div>
								<div>
									<p className="text-sm font-semibold text-gray-700">{s.title}</p>
									<p className="text-sm text-gray-500 mt-0.5">{s.description}</p>
								</div>
							</div>
						))}

						{/* Tips */}
						{mod.tips && mod.tips.length > 0 && (
							<div className="bg-yellow-50 border border-yellow-100 rounded-lg p-4 mt-4">
								<p className="text-xs font-semibold text-yellow-700 mb-2">💡 Tips</p>
								<ul className="space-y-1">
									{mod.tips.map((tip, i) => (
										<li key={i} className="text-xs text-yellow-700">• {tip}</li>
									))}
								</ul>
							</div>
						)}
					</div>
				</div>
			))}

			{/* Footer */}
			<div className="bg-gray-50 rounded-xl border border-gray-200 p-4 text-center">
				<p className="text-sm text-gray-500">
					PSS — Purchase System | Connected to IBM i AS/400
				</p>
			</div>
		</div>
	);
}