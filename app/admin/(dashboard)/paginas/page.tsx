import { db } from '@/lib/db';
import { paginas } from '@/lib/db/schema';
import { asc } from 'drizzle-orm';
import PaginasTable from './PaginasTable';
import AddPaginaButton from './AddPaginaButton';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Gestor de Páginas | Admin Extraescolar',
};

export default async function AdminPaginasPage() {
  const todasLasPaginas = await db
    .select()
    .from(paginas)
    .orderBy(asc(paginas.ordenMenu));

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-neutral-100">Directorio de Páginas (CMS)</h1>
          <p className="mt-1 text-sm text-neutral-400">
            Administra la visibilidad pública de las páginas y su aparición en el menú.
          </p>
        </div>
        <AddPaginaButton />
      </div>

      <PaginasTable initialPaginas={todasLasPaginas} />

      <div className="rounded-xl bg-blue-500/10 border border-blue-500/20 p-4 mt-8">
        <p className="text-sm font-medium text-blue-400">
          💡 <strong>Tip de Seguridad:</strong> Si desactivas una página con el Interruptor Maestro, dejará de ser accesible incluso por URL directa. Si ocultas del menú, la página seguirá operativa pero no se listará en la navegación.
        </p>
      </div>
    </div>
  );
}
