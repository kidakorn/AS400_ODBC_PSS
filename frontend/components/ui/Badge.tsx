type BadgeProps = {
	status: string;
};

const statusMap: Record<string, { label: string; className: string }> = {
	PENDING: { label: 'รออนุมัติ', className: 'bg-yellow-100 text-yellow-700' },
	APPROVED: { label: 'อนุมัติแล้ว', className: 'bg-blue-100 text-blue-700' },
	ISSUED: { label: 'จ่ายแล้ว', className: 'bg-green-100 text-green-700' },
	RETURNED: { label: 'คืนแล้ว', className: 'bg-gray-100 text-gray-600' },
	DRAFT: { label: 'ร่าง', className: 'bg-gray-100 text-gray-600' },
	RECEIVED: { label: 'รับแล้ว', className: 'bg-green-100 text-green-700' },
};

export default function Badge({ status }: BadgeProps) {
	const s = statusMap[status] ?? { label: status, className: 'bg-gray-100 text-gray-600' };
	return (
		<span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${s.className}`}>
			{s.label}
		</span>
	);
}