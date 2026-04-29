'use client'

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Megaphone, Users, CalendarDays, LogOut, Settings } from 'lucide-react';
import { logout } from '@/app/actions/auth';
import { cn } from '@/lib/utils';

export function Sidebar() {
  const pathname = usePathname();

  if (pathname === '/admin/login') return null;

  const links = [
    { href: '/admin', label: 'Resumen', icon: LayoutDashboard },
    { href: '/admin/campanas', label: 'Campañas', icon: Megaphone },
    { href: '/admin/catalogo', label: 'Catálogo', icon: Users },
    { href: '/admin/convocatorias', label: 'Convocatorias', icon: CalendarDays },
    { href: '/admin/configuracion', label: 'Ajustes', icon: Settings },
  ];

  return (
    <aside className="w-64 bg-neutral-900 border-r border-neutral-800 flex flex-col min-h-screen">
      <div className="p-6 flex items-center gap-3">
        <Image
          src="/logo.png"
          alt="Escudo"
          width={32}
          height={32}
          className="rounded-full border border-neutral-700"
        />
        <div className="leading-tight">
          <span className="text-neutral-50 font-bold tracking-tight text-sm block">Extraescolar</span>
          <span className="text-neutral-500 text-xs">Admin Panel</span>
        </div>
      </div>

      <nav className="flex-1 px-4 space-y-2 mt-4">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = pathname === link.href || (link.href !== '/admin' && pathname.startsWith(link.href));
          
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                isActive 
                  ? "bg-neutral-800 text-[#E6D444]" 
                  : "text-neutral-400 hover:text-neutral-100 hover:bg-neutral-800/50"
              )}
            >
              <Icon className="w-5 h-5" />
              {link.label}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-neutral-800">
        <form action={logout}>
          <button
            type="submit"
            className="flex items-center gap-3 px-3 py-2.5 w-full rounded-lg text-sm font-medium text-red-400 hover:text-red-300 hover:bg-red-900/20 transition-colors"
          >
            <LogOut className="w-5 h-5" />
            Cerrar Sesión
          </button>
        </form>
      </div>
    </aside>
  );
}
