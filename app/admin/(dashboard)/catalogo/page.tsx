import { db } from "@/lib/db";
import { catalogo } from "@/lib/db/schema";
import { desc } from "drizzle-orm";
import { CatalogoModal } from "@/components/admin/catalogo/CatalogoModal";
import { CatalogoActions } from "@/components/admin/catalogo/CatalogoActions";

export const dynamic = 'force-dynamic';

const TIPO_COLORS: Record<string, string> = {
  TALLER: 'bg-blue-500/10 text-blue-400',
  CURSO: 'bg-emerald-500/10 text-emerald-400',
  CONVERSATORIO: 'bg-violet-500/10 text-violet-400',
  RECITAL: 'bg-pink-500/10 text-pink-400',
  CAMPEONATO: 'bg-amber-500/10 text-amber-400',
  OTRO: 'bg-neutral-500/10 text-neutral-400',
};

const NIVEL_COLORS: Record<string, string> = {
  TODOS: 'bg-neutral-800 text-neutral-300',
  BASICO: 'bg-green-500/10 text-green-400',
  INTERMEDIO: 'bg-yellow-500/10 text-yellow-400',
  AVANZADO: 'bg-red-500/10 text-red-400',
};

export default async function CatalogoPage() {
  const allCatalogo = await db.select().from(catalogo).orderBy(desc(catalogo.id));

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-neutral-50 mb-2">Catálogo de Talleres</h1>
          <p className="text-neutral-400">Registra los perfiles de los talleres y sus profesores.</p>
        </div>
        <CatalogoModal />
      </div>

      <div className="bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-neutral-300">
            <thead className="bg-neutral-950/50 text-neutral-400 border-b border-neutral-800">
              <tr>
                <th className="px-6 py-4 font-medium">Imagen</th>
                <th className="px-6 py-4 font-medium">Taller</th>
                <th className="px-6 py-4 font-medium">Tipo</th>
                <th className="px-6 py-4 font-medium">Nivel</th>
                <th className="px-6 py-4 font-medium">Profesor</th>
                <th className="px-6 py-4 font-medium text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800">
              {allCatalogo.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-neutral-500">
                    No hay talleres en el catálogo.
                  </td>
                </tr>
              ) : (
                allCatalogo.map(c => (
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
                    <td className="px-6 py-4">
                      <p className="font-medium text-neutral-100">{c.nombre}</p>
                      {c.descripcionCorta && (
                        <p className="text-xs text-neutral-500 mt-0.5 max-w-xs truncate">{c.descripcionCorta}</p>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${TIPO_COLORS[c.tipoActividad] || TIPO_COLORS.OTRO}`}>
                        {c.tipoActividad}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${NIVEL_COLORS[c.nivel] || NIVEL_COLORS.TODOS}`}>
                        {c.nivel}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-neutral-100">{c.profesorNombre || '-'}</td>
                    <td className="px-6 py-4">
                      <CatalogoActions taller={{
                        id: c.id,
                        nombre: c.nombre,
                        descripcion: c.descripcion,
                        descripcionCorta: c.descripcionCorta,
                        tipoActividad: c.tipoActividad,
                        nivel: c.nivel,
                        imagen: c.imagen,
                        profesorNombre: c.profesorNombre,
                        profesorResena: c.profesorResena,
                        requisitos: c.requisitos,
                        dirigidoA: c.dirigidoA,
                        materiales: c.materiales
                      }} />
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
