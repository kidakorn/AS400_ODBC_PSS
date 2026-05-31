'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
	LayoutDashboard, Package, ClipboardList,
	ShoppingCart, Truck, Users, BookOpen,
} from 'lucide-react';

const menus = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Stock', href: '/stock', icon: Package },
  { label: 'Requisition', href: '/requisition', icon: ClipboardList },
  { label: 'Purchase Order', href: '/purchase-order', icon: ShoppingCart },
  { label: 'Receive', href: '/receive', icon: Truck },
  { label: 'Vendor', href: '/vendor', icon: Users },
  { label: 'Help Guide', href: '/help', icon: BookOpen },
];

export default function Sidebar() {
	const pathname = usePathname();

	return (
		<aside className="w-60 min-h-screen bg-gray-900 text-white flex flex-col">
			<div className="px-6 py-5 border-b border-gray-700">
				<h1 className="text-xl font-bold tracking-wide">PSS</h1>
				<p className="text-xs text-gray-400 mt-1">Purchase System</p>
			</div>
			<nav className="flex-1 px-3 py-4 space-y-1">
				{menus.map((menu) => {
					const Icon = menu.icon;
					const active = pathname.startsWith(menu.href);
					return (
						<Link
							key={menu.href}
							href={menu.href}
							className={`flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm transition-colors ${active
								? 'bg-blue-600 text-white'
								: 'text-gray-400 hover:bg-gray-800 hover:text-white'
								}`}
						>
							<Icon size={18} />
							{menu.label}
						</Link>
					);
				})}
			</nav>
			<div className="px-6 py-4 border-t border-gray-700 text-xs text-gray-500">
				AS/400 Connected
			</div>
		</aside>
	);
}