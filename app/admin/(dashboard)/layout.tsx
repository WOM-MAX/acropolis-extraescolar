import { Sidebar } from '@/components/admin/Sidebar';
import { Toaster } from 'react-hot-toast';
import { ReactNode } from 'react';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Admin - Acrópolis Extraescolar',
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen bg-neutral-950">
      <Toaster position="top-right" />
      <Sidebar />
      <main className="flex-1 overflow-y-auto">
        <div className="p-6 lg:p-8">{children}</div>
      </main>
    </div>
  );
}
