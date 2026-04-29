import { db } from "@/lib/db";
import { campanas, catalogo, convocatorias } from "@/lib/db/schema";
import { desc, eq } from "drizzle-orm";
import { ConvocatoriaModal } from "@/components/admin/convocatorias/ConvocatoriaModal";
import { ConvocatoriaActions } from "@/components/admin/convocatorias/ConvocatoriaActions";

export const dynamic = 'force-dynamic';

function formatDateForInput(date: Date): string {
  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export default async function ConvocatoriasPage() {
  const allConvocatorias = await db
    .select({
      id: convocatorias.id,
      campanaId: convocatorias.campanaId,
      catalogoId: convocatorias.catalogoId,
      campanaNombre: campanas.nombre,
      tallerNombre: catalogo.nombre,
      cuposTotales: convocatorias.cuposTotales,
      cuposDisponibles: convocatorias.cuposDisponibles,
      destacado: convocatorias.destacado,
      fechaInicio: convocatorias.fechaInicio,
      fechaFin: convocatorias.fechaFin,
      estado: convocatorias.estado
    })
    .from(convocatorias)
    .innerJoin(campanas, eq(convocatorias.campanaId, campanas.id))
    .innerJoin(catalogo, eq(convocatorias.catalogoId, catalogo.id))
    .orderBy(desc(convocatorias.id));

  const [activeCampanas, allCatalogo] = await Promise.all([
    db.select({ id: campanas.id, nombre: campanas.nombre }).from(campanas).where(eq(campanas.activa, true)),
    db.select({ id: catalogo.id, nombre: catalogo.nombre }).from(catalogo)
  ]);

  return (
    <div>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-neutral-50 mb-2">Convocatorias (Eventos)</h1>
          <p className="text-neutral-400">Asigna talleres a una campaña con fechas y cupos definidos.</p>
        </div>
        <ConvocatoriaModal campanas={activeCampanas} catalogos={allCatalogo} />
      </div>

      <div className="bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-neutral-300">
            <thead className="bg-neutral-950/50 text-neutral-400 border-b border-neutral-800">
              <tr>
                <th className="px-6 py-4 font-medium">Taller</th>
                <th className="px-6 py-4 font-medium">Campaña</th>
                <th className="px-6 py-4 font-medium">Inicio</th>
                <th className="px-6 py-4 font-medium">Cupos (Disp/Total)</th>
                <th className="px-6 py-4 font-medium">Estado</th>
                <th className="px-6 py-4 font-medium text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800">
              {allConvocatorias.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-neutral-500">
                    No hay convocatorias registradas.
                  </td>
                </tr>
              ) : (
                allConvocatorias.map(c => (
                  <tr key={c.id} className="hover:bg-neutral-800/30 transition-colors">
                    <td className="px-6 py-4 font-medium text-neutral-100">{c.tallerNombre}</td>
                    <td className="px-6 py-4 text-neutral-400">{c.campanaNombre}</td>
                    <td className="px-6 py-4 text-neutral-400">{c.fechaInicio.toLocaleDateString('es-CL')}</td>
                    <td className="px-6 py-4">
                      <span className="font-medium text-[#E6D444]">{c.cuposDisponibles}</span> / {c.cuposTotales}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${c.estado === 'ABIERTA' ? 'bg-green-500/10 text-green-400' : 'bg-neutral-800 text-neutral-400'}`}>
                        {c.estado}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <ConvocatoriaActions
                        convocatoria={{
                          id: c.id,
                          campanaId: c.campanaId,
                          catalogoId: c.catalogoId,
                          cuposTotales: c.cuposTotales,
                          destacado: c.destacado,
                          fechaInicio: formatDateForInput(c.fechaInicio),
                          fechaFin: formatDateForInput(c.fechaFin),
                          estado: c.estado!,
                        }}
                        campanas={activeCampanas}
                        catalogos={allCatalogo}
                      />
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
