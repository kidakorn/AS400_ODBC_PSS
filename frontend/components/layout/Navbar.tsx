export default function Navbar({ title }: { title: string }) {
	return (
		<header className="h-14 bg-white border-b border-gray-200 flex items-center justify-between px-6">
			<h2 className="text-base font-semibold text-gray-700">{title}</h2>
			<div className="flex items-center gap-3">
				<span className="text-sm text-gray-500">User: Admin</span>
				<div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-bold">
					A
				</div>
			</div>
		</header>
	);
}