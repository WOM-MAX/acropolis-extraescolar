import { Sidebar } from '@/components/admin/Sidebar';
import { ReactNode } from 'react';

export const metadata = {
  title: 'Admin - Colegio Acrópolis',
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen bg-neutral-950">
      <Sidebar />
      <main className="flex-1 overflow-y-auto">
        <div className="p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
