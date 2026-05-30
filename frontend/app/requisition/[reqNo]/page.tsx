/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react-hooks/set-state-in-effect */
'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { fetchAPI } from '@/lib/api';
import Badge from '@/components/ui/Badge';
import { ArrowLeft } from 'lucide-react';

type ReqDetail = {
	LINE_NO: number;
	ITEM_CODE: string;
	ITEM_NAME: string;
	UNIT: string;
	QTY_REQ: number;
	QTY_ISSUE: number;
};

type ReqHeader = {
	REQ_NO: string;
	REQ_DATE: string;
	REQ_BY: string;
	DEPT: string;
	STATUS: string;
	APPROVED_BY: string;
};

export default function RequisitionDetailPage() {
	const { reqNo } = useParams<{ reqNo: string }>();
	const router = useRouter();
	const [header, setHeader] = useState<ReqHeader | null>(null);
	const [detail, setDetail] = useState<ReqDetail[]>([]);
	const [loading, setLoading] = useState(true);
	const [actionLoading, setActionLoading] = useState(false);

	const load = async () => {
		try {
			const data = await fetchAPI<{ header: ReqHeader; detail: ReqDetail[] }>(
				`/api/requisition/${reqNo}`
			);
			setHeader(data.header);
			setDetail(data.detail);
		} catch (err) {
			console.error(err);
		} finally {
			setLoading(false);
		}
	};

	useEffect(() => { load(); }, [reqNo]);

	const handleAction = async (action: 'approve' | 'issue' | 'return') => {
		setActionLoading(true);
		try {
			await fetchAPI(`/api/requisition/${reqNo}/${action}`, {
				method: 'PATCH',
				body: JSON.stringify({ approvedBy: 'Admin' }),
			});
			await load();
		} catch (err) {
			console.error(err);
		} finally {
			setActionLoading(false);
		}
	};

	if (loading) return <div className="p-6 text-gray-400">Loading...</div>;
	if (!header) return <div className="p-6 text-gray-400">Not found</div>;

	const status = header.STATUS.trim();

	return (
		<div className="space-y-6 max-w-4xl">
			{/* Back */}
			<button
				onClick={() => router.push('/requisition')}
				className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700"
			>
				<ArrowLeft size={16} /> Back to Requisition
			</button>

			{/* Header */}
			<div className="bg-white rounded-xl border border-gray-200 p-6">
				<div className="flex justify-between items-start">
					<div>
						<h3 className="font-bold text-lg text-gray-800">{header.REQ_NO.trim()}</h3>
						<p className="text-sm text-gray-500 mt-1">
							{String(header.REQ_DATE).slice(0, 10)}
						</p>
					</div>
					<Badge status={status} />
				</div>

				<div className="grid grid-cols-3 gap-6 mt-6">
					<div>
						<p className="text-xs text-gray-400">Requested By</p>
						<p className="text-sm font-medium mt-1">{header.REQ_BY.trim()}</p>
					</div>
					<div>
						<p className="text-xs text-gray-400">Department</p>
						<p className="text-sm font-medium mt-1">{header.DEPT.trim()}</p>
					</div>
					<div>
						<p className="text-xs text-gray-400">Approved By</p>
						<p className="text-sm font-medium mt-1">{header.APPROVED_BY?.trim() || '-'}</p>
					</div>
				</div>
			</div>

			{/* Detail */}
			<div className="bg-white rounded-xl border border-gray-200">
				<div className="px-6 py-4 border-b border-gray-100">
					<h4 className="text-sm font-semibold text-gray-600">Items</h4>
				</div>
				<table className="w-full text-sm">
					<thead className="bg-gray-50 text-gray-500">
						<tr>
							<th className="px-6 py-3 text-left">#</th>
							<th className="px-6 py-3 text-left">Code</th>
							<th className="px-6 py-3 text-left">Item Name</th>
							<th className="px-6 py-3 text-left">Unit</th>
							<th className="px-6 py-3 text-right">Qty Request</th>
							<th className="px-6 py-3 text-right">Qty Issued</th>
						</tr>
					</thead>
					<tbody className="divide-y divide-gray-100">
						{detail.map((d) => (
							<tr key={d.LINE_NO} className="hover:bg-gray-50">
								<td className="px-6 py-3 text-gray-400">{d.LINE_NO}</td>
								<td className="px-6 py-3 font-medium">{d.ITEM_CODE.trim()}</td>
								<td className="px-6 py-3">{d.ITEM_NAME.trim()}</td>
								<td className="px-6 py-3 text-gray-500">{d.UNIT.trim()}</td>
								<td className="px-6 py-3 text-right">{d.QTY_REQ}</td>
								<td className="px-6 py-3 text-right font-semibold text-green-600">{d.QTY_ISSUE}</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>

			{/* Actions */}
			<div className="flex justify-end gap-3">
				{status === 'PENDING' && (
					<button
						onClick={() => handleAction('approve')}
						disabled={actionLoading}
						className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 disabled:opacity-50"
					>
						{actionLoading ? 'Processing...' : 'Approve'}
					</button>
				)}
				{status === 'APPROVED' && (
					<button
						onClick={() => handleAction('issue')}
						disabled={actionLoading}
						className="px-4 py-2 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 disabled:opacity-50"
					>
						{actionLoading ? 'Processing...' : 'Issue Items'}
					</button>
				)}
				{status === 'ISSUED' && (
					<button
						onClick={() => handleAction('return')}
						disabled={actionLoading}
						className="px-4 py-2 bg-gray-600 text-white text-sm rounded-lg hover:bg-gray-700 disabled:opacity-50"
					>
						{actionLoading ? 'Processing...' : 'Return Items'}
					</button>
				)}
			</div>
		</div>
	);
}