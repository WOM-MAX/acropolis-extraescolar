'use client'

import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Megaphone,
  Users,
  CalendarDays,
  LogOut,
  Settings,
  Bell,
  Files,
  Globe,
  Menu,
  X,
  ClipboardList,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useState } from 'react';

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (pathname === '/admin/login') return null;

  const links = [
    { href: '/admin', label: 'Resumen', icon: LayoutDashboard },
    { href: '/admin/campanas', label: 'Campañas', icon: Megaphone },
    { href: '/admin/catalogo', label: 'Catálogo', icon: Users },
    { href: '/admin/convocatorias', label: 'Convocatorias', icon: CalendarDays },
    { href: '/admin/nominas', label: 'Nóminas', icon: ClipboardList },
    { href: '/admin/paginas', label: 'Páginas Web', icon: Files },
    { href: '/admin/popups', label: 'Popups', icon: Bell },
    { href: '/admin/configuracion', label: 'Ajustes', icon: Settings },
  ];

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/admin/login');
  }

  return (
    <>
      {/* Overlay mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Mobile top bar */}
      <div className="sticky top-0 z-30 flex items-center gap-4 border-b border-neutral-800 bg-neutral-900 px-4 py-3 lg:hidden">
        <button
          onClick={() => setSidebarOpen(true)}
          className="rounded-xl p-2 text-neutral-300 hover:bg-neutral-800"
        >
          <Menu size={20} />
        </button>
        <span className="text-sm font-semibold text-neutral-100">Panel Administrativo</span>
      </div>

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col bg-neutral-900 border-r border-neutral-800 transition-transform duration-300 lg:static lg:translate-x-0",
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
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
          <button
            onClick={() => setSidebarOpen(false)}
            className="ml-auto text-neutral-500 lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 px-4 space-y-1 mt-4 overflow-y-auto">
          {links.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href || (link.href !== '/admin' && pathname.startsWith(link.href));
            
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setSidebarOpen(false)}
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

        <div className="p-4 border-t border-neutral-800 space-y-2">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 px-3 py-2.5 w-full rounded-lg text-sm font-medium text-neutral-400 hover:text-neutral-100 hover:bg-neutral-800/50 transition-colors"
          >
            <Globe className="w-5 h-5" />
            Ver Sitio Web
          </a>
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2.5 w-full rounded-lg text-sm font-medium text-red-400 hover:text-red-300 hover:bg-red-900/20 transition-colors"
          >
            <LogOut className="w-5 h-5" />
            Cerrar Sesión
          </button>
        </div>
      </aside>
    </>
  );
}
