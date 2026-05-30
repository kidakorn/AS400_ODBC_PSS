type BadgeProps = {
	status: string;
};

const statusMap: Record<string, { label: string; className: string }> = {
	PENDING: { label: 'Pending', className: 'bg-yellow-100 text-yellow-700' },
	APPROVED: { label: 'Approved', className: 'bg-blue-100 text-blue-700' },
	ISSUED: { label: 'Issued', className: 'bg-green-100 text-green-700' },
	RETURNED: { label: 'Returned', className: 'bg-gray-100 text-gray-600' },
	DRAFT: { label: 'Draft', className: 'bg-gray-100 text-gray-600' },
	RECEIVED: { label: 'Received', className: 'bg-green-100 text-green-700' },
};

export default function Badge({ status }: BadgeProps) {
	const s = statusMap[status] ?? { label: status, className: 'bg-gray-100 text-gray-600' };
	return (
		<span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${s.className}`}>
			{s.label}
		</span>
	);
}