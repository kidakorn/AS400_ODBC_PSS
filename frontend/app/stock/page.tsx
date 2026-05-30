import { fetchAPI } from '@/lib/api';
import { ItemMaster } from '@/lib/types';

export const revalidate = 30;

export default async function StockPage() {
	let stocks: ItemMaster[] = [];

	try {
		stocks = await fetchAPI<ItemMaster[]>('/api/stock');
	} catch (err) {
		console.error(err);
	}

	return (
		<div className="space-y-4">
			<div className="flex justify-between items-center">
				<h3 className="font-semibold text-gray-700">Stock Overview</h3>
				<input
					type="text"
					placeholder="Search item..."
					className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm w-64 focus:outline-none focus:ring-2 focus:ring-blue-500"
				/>
			</div>

			<div className="bg-white rounded-xl border border-gray-200">
				<table className="w-full text-sm">
					<thead className="bg-gray-50 text-gray-500">
						<tr>
							<th className="px-6 py-3 text-left">Code</th>
							<th className="px-6 py-3 text-left">Item Name</th>
							<th className="px-6 py-3 text-left">Unit</th>
							<th className="px-6 py-3 text-right">On Hand</th>
							<th className="px-6 py-3 text-right">Min Qty</th>
							<th className="px-6 py-3 text-left">Location</th>
							<th className="px-6 py-3 text-left">Status</th>
						</tr>
					</thead>
					<tbody className="divide-y divide-gray-100">
						{stocks.length === 0 ? (
							<tr>
								<td colSpan={7} className="px-6 py-8 text-center text-gray-400">
									No data found
								</td>
							</tr>
						) : (
							stocks.map((item) => (
								<tr key={item.ITEM_CODE} className="hover:bg-gray-50">
									<td className="px-6 py-3 font-medium text-gray-700">{item.ITEM_CODE.trim()}</td>
									<td className="px-6 py-3">{item.ITEM_NAME.trim()}</td>
									<td className="px-6 py-3 text-gray-500">{item.UNIT.trim()}</td>
									<td className={`px-6 py-3 text-right font-semibold ${item.QTY_ONHAND < item.QTY_MIN ? 'text-red-500' : 'text-green-600'
										}`}>
										{item.QTY_ONHAND}
									</td>
									<td className="px-6 py-3 text-right text-gray-400">{item.QTY_MIN}</td>
									<td className="px-6 py-3 text-gray-500">{item.LOCATION.trim()}</td>
									<td className="px-6 py-3">
										{item.QTY_ONHAND < item.QTY_MIN ? (
											<span className="px-2 py-0.5 bg-red-100 text-red-600 rounded-full text-xs font-medium">
												Low Stock
											</span>
										) : (
											<span className="px-2 py-0.5 bg-green-100 text-green-600 rounded-full text-xs font-medium">
												Normal
											</span>
										)}
									</td>
								</tr>
							))
						)}
					</tbody>
				</table>
			</div>
		</div>
	);
}