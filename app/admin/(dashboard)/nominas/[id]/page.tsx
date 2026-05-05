import { db } from "@/lib/db";
import { convocatorias, catalogo, campanas, inscripciones } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { NominaTableClient } from "@/components/admin/nominas/NominaTableClient";

export const dynamic = 'force-dynamic';

export default async function NominaDetallePage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const { id } = resolvedParams;

  if (isNaN(Number(id))) {
    notFound();
  }

  // Get convocatoria details
  const convResult = await db
    .select({
      id: convocatorias.id,
      titulo: catalogo.nombre,
      tipoActividad: catalogo.tipoActividad,
      campanaNombre: campanas.nombre,
      cuposTotales: convocatorias.cuposTotales,
      cuposDisponibles: convocatorias.cuposDisponibles,
      fechaInicio: convocatorias.fechaInicio,
      profesorNombre: catalogo.profesorNombre,
    })
    .from(convocatorias)
    .innerJoin(catalogo, eq(convocatorias.catalogoId, catalogo.id))
    .innerJoin(campanas, eq(convocatorias.campanaId, campanas.id))
    .where(eq(convocatorias.id, Number(id)))
    .limit(1);

  if (convResult.length === 0) {
    notFound();
  }

  const taller = convResult[0];

  // Get inscripciones
  const listaInscripciones = await db
    .select()
    .from(inscripciones)
    .where(eq(inscripciones.convocatoriaId, taller.id))
    .orderBy(desc(inscripciones.creadoEn));

  const alumnos = listaInscripciones.map(ins => ({
    id: ins.id,
    alumnoNombre: ins.alumnoNombre,
    alumnoRut: ins.alumnoRut,
    apoderadoNombre: ins.apoderadoNombre,
    apoderadoEmail: ins.apoderadoEmail,
    estado: ins.estado,
    fecha: ins.creadoEn.toISOString(),
  }));

  const inscritosTotales = alumnos.length;
  const inscritosConfirmados = alumnos.filter(a => a.estado === 'CONFIRMADA').length;

  return (
    <div className="space-y-6">
      <div className="print:hidden">
        <Link href="/admin/nominas" className="inline-flex items-center text-neutral-400 hover:text-[#E6D444] transition-colors mb-6">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Volver a Nóminas
        </Link>
      </div>

      <div id="print-area">
        {/* Header for both web and print */}
        <div className="bg-neutral-900 border border-neutral-800 print:bg-white print:border-none print:mb-8 rounded-xl p-6 shadow-sm mb-8">
          <div className="flex justify-between items-start">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <span className="px-2 py-1 bg-[#E6D444] text-black text-xs font-bold rounded uppercase tracking-wider print:border print:border-black">
                  {taller.tipoActividad}
                </span>
                <span className="text-neutral-400 text-sm print:text-black">
                  Campaña: {taller.campanaNombre}
                </span>
              </div>
              <h1 className="text-3xl font-bold text-white print:text-black mb-2">{taller.titulo}</h1>
              <p className="text-neutral-400 print:text-black text-lg">Profesor(a): {taller.profesorNombre}</p>
            </div>
            <div className="text-right">
              <div className="text-sm text-neutral-400 print:text-black mb-1">Ocupación (Confirmados)</div>
              <div className="text-2xl font-bold text-[#E6D444] print:text-black">
                {inscritosConfirmados} / {taller.cuposTotales}
              </div>
            </div>
          </div>
        </div>

        <NominaTableClient 
          convocatoriaId={taller.id} 
          alumnos={alumnos}
          tallerNombre={taller.titulo}
          profesorNombre={taller.profesorNombre}
        />
      </div>
    </div>
  );
}
