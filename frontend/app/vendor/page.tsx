/* eslint-disable react-hooks/set-state-in-effect */
'use client';

import { useEffect, useState } from 'react';
import { fetchAPI } from '@/lib/api';
import { Vendor } from '@/lib/types';
import { Pencil, Trash2, Plus } from 'lucide-react';

export default function VendorPage() {
	const [vendors, setVendors] = useState<Vendor[]>([]);
	const [showForm, setShowForm] = useState(false);
	const [editing, setEditing] = useState<Vendor | null>(null);
	const [form, setForm] = useState({
		vendorCode: '', vendorName: '', contact: '',
		phone: '', email: '', address: '',
	});
	const [loading, setLoading] = useState(false);

	const load = async () => {
		const data = await fetchAPI<Vendor[]>('/api/vendor');
		setVendors(data);
	};

	useEffect(() => { load(); }, []);

	const openNew = () => {
		setEditing(null);
		setForm({ vendorCode: '', vendorName: '', contact: '', phone: '', email: '', address: '' });
		setShowForm(true);
	};

	const openEdit = (v: Vendor) => {
		setEditing(v);
		setForm({
			vendorCode: v.VENDOR_CODE.trim(),
			vendorName: v.VENDOR_NAME.trim(),
			contact: v.CONTACT.trim(),
			phone: v.PHONE.trim(),
			email: v.EMAIL.trim(),
			address: v.ADDRESS.trim(),
		});
		setShowForm(true);
	};

	const handleSave = async () => {
		setLoading(true);
		try {
			if (editing) {
				await fetchAPI(`/api/vendor/${form.vendorCode}`, {
					method: 'PUT',
					body: JSON.stringify(form),
				});
			} else {
				await fetchAPI('/api/vendor', {
					method: 'POST',
					body: JSON.stringify(form),
				});
			}
			setShowForm(false);
			await load();
		} catch (err) {
			console.error(err);
		} finally {
			setLoading(false);
		}
	};

	const handleDelete = async (code: string) => {
		if (!confirm(`Delete vendor ${code}?`)) return;
		await fetchAPI(`/api/vendor/${code}`, { method: 'DELETE' });
		await load();
	};

	return (
		<div className="space-y-4">
			<div className="flex justify-between items-center">
				<h3 className="font-semibold text-gray-700">Vendor Master</h3>
				<button
					onClick={openNew}
					className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700"
				>
					<Plus size={14} /> Add Vendor
				</button>
			</div>

			{/* Table */}
			<div className="bg-white rounded-xl border border-gray-200">
				<table className="w-full text-sm">
					<thead className="bg-gray-50 text-gray-500">
						<tr>
							<th className="px-6 py-3 text-left">Code</th>
							<th className="px-6 py-3 text-left">Vendor Name</th>
							<th className="px-6 py-3 text-left">Contact</th>
							<th className="px-6 py-3 text-left">Phone</th>
							<th className="px-6 py-3 text-left">Email</th>
							<th className="px-6 py-3 text-left">Action</th>
						</tr>
					</thead>
					<tbody className="divide-y divide-gray-100">
						{vendors.length === 0 ? (
							<tr>
								<td colSpan={6} className="px-6 py-8 text-center text-gray-400">No data found</td>
							</tr>
						) : (
							vendors.map((v) => (
								<tr key={v.VENDOR_CODE} className="hover:bg-gray-50">
									<td className="px-6 py-3 font-medium">{v.VENDOR_CODE.trim()}</td>
									<td className="px-6 py-3">{v.VENDOR_NAME.trim()}</td>
									<td className="px-6 py-3 text-gray-500">{v.CONTACT.trim()}</td>
									<td className="px-6 py-3 text-gray-500">{v.PHONE.trim()}</td>
									<td className="px-6 py-3 text-gray-500">{v.EMAIL.trim()}</td>
									<td className="px-6 py-3 flex gap-3">
										<button onClick={() => openEdit(v)} className="text-blue-500 hover:text-blue-700">
											<Pencil size={15} />
										</button>
										<button onClick={() => handleDelete(v.VENDOR_CODE.trim())} className="text-red-400 hover:text-red-600">
											<Trash2 size={15} />
										</button>
									</td>
								</tr>
							))
						)}
					</tbody>
				</table>
			</div>

			{/* Modal Form */}
			{showForm && (
				<div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
					<div className="bg-white rounded-xl p-6 w-full max-w-lg space-y-4 shadow-xl">
						<h4 className="font-semibold text-gray-700">
							{editing ? 'Edit Vendor' : 'Add Vendor'}
						</h4>
						<div className="grid grid-cols-2 gap-4">
							<div>
								<label className="text-xs text-gray-500">Vendor Code</label>
								<input
									type="text"
									value={form.vendorCode}
									onChange={(e) => setForm({ ...form, vendorCode: e.target.value })}
									disabled={!!editing}
									className="mt-1 w-full border border-gray-200 rounded-lg px-3 py-2 text-sm disabled:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
								/>
							</div>
							<div>
								<label className="text-xs text-gray-500">Vendor Name</label>
								<input
									type="text"
									value={form.vendorName}
									onChange={(e) => setForm({ ...form, vendorName: e.target.value })}
									className="mt-1 w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
								/>
							</div>
							<div>
								<label className="text-xs text-gray-500">Contact</label>
								<input
									type="text"
									value={form.contact}
									onChange={(e) => setForm({ ...form, contact: e.target.value })}
									className="mt-1 w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
								/>
							</div>
							<div>
								<label className="text-xs text-gray-500">Phone</label>
								<input
									type="text"
									value={form.phone}
									onChange={(e) => setForm({ ...form, phone: e.target.value })}
									className="mt-1 w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
								/>
							</div>
							<div>
								<label className="text-xs text-gray-500">Email</label>
								<input
									type="text"
									value={form.email}
									onChange={(e) => setForm({ ...form, email: e.target.value })}
									className="mt-1 w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
								/>
							</div>
							<div>
								<label className="text-xs text-gray-500">Address</label>
								<input
									type="text"
									value={form.address}
									onChange={(e) => setForm({ ...form, address: e.target.value })}
									className="mt-1 w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
								/>
							</div>
						</div>
						<div className="flex justify-end gap-3 pt-2">
							<button
								onClick={() => setShowForm(false)}
								className="px-4 py-2 border border-gray-200 text-sm rounded-lg hover:bg-gray-50"
							>
								Cancel
							</button>
							<button
								onClick={handleSave}
								disabled={loading}
								className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 disabled:opacity-50"
							>
								{loading ? 'Saving...' : 'Save'}
							</button>
						</div>
					</div>
				</div>
			)}
		</div>
	);
}