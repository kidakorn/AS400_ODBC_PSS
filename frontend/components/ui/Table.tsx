type Column<T> = {
	header: string;
	accessor: keyof T;
	render?: (value: T[keyof T], row: T) => React.ReactNode;
	align?: 'left' | 'right' | 'center';
};

type TableProps<T> = {
	columns: Column<T>[];
	data: T[];
	onRowClick?: (row: T) => void;
};

export default function Table<T>({ columns, data, onRowClick }: TableProps<T>) {
	return (
		<div className="overflow-x-auto">
			<table className="w-full text-sm">
				<thead className="bg-gray-50 text-gray-500">
					<tr>
						{columns.map((col, i) => (
							<th
								key={i}
								className={`px-6 py-3 font-medium text-${col.align ?? 'left'}`}
							>
								{col.header}
							</th>
						))}
					</tr>
				</thead>
				<tbody className="divide-y divide-gray-100">
					{data.length === 0 ? (
						<tr>
							<td colSpan={columns.length} className="px-6 py-8 text-center text-gray-400">
								ไม่พบข้อมูล
							</td>
						</tr>
					) : (
						data.map((row, i) => (
							<tr
								key={i}
								className={`hover:bg-gray-50 ${onRowClick ? 'cursor-pointer' : ''}`}
								onClick={() => onRowClick?.(row)}
							>
								{columns.map((col, j) => (
									<td
										key={j}
										className={`px-6 py-3 text-${col.align ?? 'left'}`}
									>
										{col.render
											? col.render(row[col.accessor], row)
											: String(row[col.accessor] ?? '')}
									</td>
								))}
							</tr>
						))
					)}
				</tbody>
			</table>
		</div>
	);
}