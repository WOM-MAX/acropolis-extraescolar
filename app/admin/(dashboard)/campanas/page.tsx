import { db } from "@/lib/db";
import { campanas } from "@/lib/db/schema";
import { desc } from "drizzle-orm";
import { CampanaModal } from "@/components/admin/campanas/CampanaModal";
import { CampanaActions } from "@/components/admin/campanas/CampanaActions";

export const dynamic = 'force-dynamic';

export default async function CampanasPage() {
  const allCampanas = await db.select().from(campanas).orderBy(desc(campanas.id));

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-neutral-50 mb-2">Campañas</h1>
          <p className="text-neutral-400">Gestiona los semestres o temporadas de talleres.</p>
        </div>
        <CampanaModal />
      </div>

      <div className="bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-neutral-300">
            <thead className="bg-neutral-950/50 text-neutral-400 border-b border-neutral-800">
              <tr>
                <th className="px-6 py-4 font-medium">Imagen</th>
                <th className="px-6 py-4 font-medium">Nombre</th>
                <th className="px-6 py-4 font-medium">Descripción</th>
                <th className="px-6 py-4 font-medium">Estado</th>
                <th className="px-6 py-4 font-medium text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800">
              {allCampanas.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-neutral-500">
                    No hay campañas registradas.
                  </td>
                </tr>
              ) : (
                allCampanas.map(c => (
                  <tr key={c.id} className="hover:bg-neutral-800/30 transition-colors">
                    <td className="px-6 py-4">
                      {c.imagen ? (
                        <img src={c.imagen} alt={c.nombre} className="w-12 h-12 rounded-lg object-cover border border-neutral-700" />
                      ) : (
                        <div className="w-12 h-12 rounded-lg bg-neutral-800 border border-neutral-700 flex items-center justify-center text-neutral-600 text-xs">
                          N/A
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 font-medium text-neutral-100">{c.nombre}</td>
                    <td className="px-6 py-4 text-neutral-400 max-w-xs truncate">{c.descripcion || '-'}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${c.activa ? 'bg-green-500/10 text-green-400' : 'bg-neutral-800 text-neutral-400'}`}>
                        {c.activa ? 'Activa' : 'Inactiva'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <CampanaActions campana={{ id: c.id, nombre: c.nombre, descripcion: c.descripcion, imagen: c.imagen, activa: c.activa! }} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
