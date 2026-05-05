import { db } from "@/lib/db";
import { convocatorias, catalogo, campanas, inscripciones } from "@/lib/db/schema";
import { eq, desc, sql } from "drizzle-orm";
import Link from "next/link";
import { ClipboardList, Users } from "lucide-react";

export const dynamic = 'force-dynamic';

export default async function NominasPage() {
  // Query convocatorias with the total number of confirmed inscripciones
  const talleres = await db
    .select({
      id: convocatorias.id,
      titulo: catalogo.nombre,
      tipoActividad: catalogo.tipoActividad,
      campanaNombre: campanas.nombre,
      cuposTotales: convocatorias.cuposTotales,
      cuposDisponibles: convocatorias.cuposDisponibles,
      estado: convocatorias.estado,
      fechaInicio: convocatorias.fechaInicio,
      inscritosConfirmados: sql<number>`count(case when ${inscripciones.estado} = 'CONFIRMADA' then 1 else null end)::int`,
    })
    .from(convocatorias)
    .innerJoin(catalogo, eq(convocatorias.catalogoId, catalogo.id))
    .innerJoin(campanas, eq(convocatorias.campanaId, campanas.id))
    .leftJoin(inscripciones, eq(convocatorias.id, inscripciones.convocatoriaId))
    .groupBy(
      convocatorias.id,
      catalogo.nombre,
      catalogo.tipoActividad,
      campanas.nombre,
    )
    .orderBy(desc(convocatorias.fechaInicio));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white mb-2">Nóminas y Reportes</h1>
        <p className="text-neutral-400">Selecciona un taller para ver la lista de alumnos inscritos.</p>
      </div>

      <div className="bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-neutral-800/50 text-neutral-400 border-b border-neutral-800">
              <tr>
                <th className="px-6 py-4 font-medium">Taller / Actividad</th>
                <th className="px-6 py-4 font-medium">Campaña</th>
                <th className="px-6 py-4 font-medium">Estado</th>
                <th className="px-6 py-4 font-medium">Inscritos</th>
                <th className="px-6 py-4 font-medium text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800/50">
              {talleres.map((taller) => (
                <tr key={taller.id} className="hover:bg-neutral-800/30 transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-medium text-neutral-200">{taller.titulo}</div>
                    <div className="text-xs text-neutral-500 mt-1">{taller.tipoActividad}</div>
                  </td>
                  <td className="px-6 py-4 text-neutral-300">
                    {taller.campanaNombre}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium border ${
                      taller.estado === 'ABIERTA' 
                        ? 'bg-green-500/10 text-green-400 border-green-500/20'
                        : 'bg-neutral-800 text-neutral-400 border-neutral-700'
                    }`}>
                      {taller.estado}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-neutral-500" />
                      <span className="text-neutral-300">
                        {taller.inscritosConfirmados} / {taller.cuposTotales}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Link
                      href={`/admin/nominas/${taller.id}`}
                      className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#E6D444]/10 text-[#E6D444] hover:bg-[#E6D444]/20 rounded-lg text-sm font-medium transition-colors"
                    >
                      <ClipboardList className="w-4 h-4" />
                      Ver Nómina
                    </Link>
                  </td>
                </tr>
              ))}
              {talleres.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-neutral-500">
                    No hay talleres ni convocatorias registradas.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
