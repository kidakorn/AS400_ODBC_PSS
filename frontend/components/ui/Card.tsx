export default function Card({
	title,
	value,
	sub,
	color = 'blue',
}: {
	title: string;
	value: string | number;
	sub?: string;
	color?: 'blue' | 'green' | 'yellow' | 'red';
}) {
	const colorMap = {
		blue: 'bg-blue-50 text-blue-600',
		green: 'bg-green-50 text-green-600',
		yellow: 'bg-yellow-50 text-yellow-600',
		red: 'bg-red-50 text-red-600',
	};

	return (
		<div className="bg-white rounded-xl border border-gray-200 p-5">
			<p className="text-sm text-gray-500">{title}</p>
			<p className={`text-3xl font-bold mt-1 ${colorMap[color].split(' ')[1]}`}>
				{value}
			</p>
			{sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
		</div>
	);
}