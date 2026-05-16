import { db } from "@/lib/db";
import { convocatorias, catalogo, campanas } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { Calendar, Clock, MapPin, Users, Star, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { EventDetailClient } from "./EventDetailClient";
import Image from "next/image";

export const revalidate = 3600; // Caché público de 1 hora

export default async function EventoDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  const { id } = resolvedParams;

  if (isNaN(Number(id))) {
    notFound();
  }

  const result = await db
    .select({
      convocatoria: convocatorias,
      catalogo: catalogo,
      campana: campanas,
    })
    .from(convocatorias)
    .innerJoin(catalogo, eq(convocatorias.catalogoId, catalogo.id))
    .innerJoin(campanas, eq(convocatorias.campanaId, campanas.id))
    .where(eq(convocatorias.id, Number(id)))
    .limit(1);

  if (result.length === 0) {
    return <div>No se encontró la convocatoria con ID: {id}</div>;
  }

  const { convocatoria, catalogo: cat, campana } = result[0];

  const inscritos = convocatoria.cuposTotales - convocatoria.cuposDisponibles;
  const disponible = convocatoria.cuposDisponibles > 0;
  const fechaStr = new Date(convocatoria.fechaInicio).toLocaleDateString('es-CL', {
    weekday: 'long', day: 'numeric', month: 'long'
  });
  const horaStr = new Date(convocatoria.fechaInicio).toLocaleTimeString('es-CL', {
    hour: '2-digit', minute: '2-digit'
  });

  return (
    <main className="min-h-screen bg-[#111111] pt-24 pb-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Breadcrumb / Back button */}
        <Link 
          href="/" 
          className="inline-flex items-center bg-[#E6D444] text-black hover:bg-[#f5e34a] hover:shadow-[0_0_20px_rgba(230,212,68,0.4)] transition-all font-bold py-2.5 px-5 rounded-xl mb-8"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Volver a Eventos
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          
          {/* Columna Izquierda: Contenido Principal */}
          <div className="lg:col-span-2 space-y-10">
            
            {/* Header / Imagen */}
            <div className="rounded-3xl overflow-hidden border border-neutral-800 shadow-2xl bg-neutral-900 relative">
              <div className="aspect-[16/9] w-full relative">
                {cat.imagen ? (
                  <img src={cat.imagen} alt={cat.nombre} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-[#2B3A67] to-[#1E2A4A] flex items-center justify-center">
                    <Star className="w-20 h-20 text-white/20" />
                  </div>
                )}
                <div className="absolute top-4 left-4 flex gap-2">
                  <span className="bg-[#E6D444] text-black px-3 py-1 rounded-full text-sm font-bold shadow-lg">
                    {cat.tipoActividad}
                  </span>
                  <span className="bg-neutral-900/80 backdrop-blur text-white px-3 py-1 rounded-full text-sm font-medium border border-neutral-700">
                    Nivel: {cat.nivel}
                  </span>
                </div>
              </div>
            </div>

            {/* Título y Descripción */}
            <div>
              <h1 className="text-4xl sm:text-5xl font-extrabold text-neutral-50 tracking-tight mb-4">
                {cat.nombre}
              </h1>
              <p className="text-lg text-[#E6D444] mb-8 font-medium">
                Campaña: {campana.nombre}
              </p>
              
              <div className="prose prose-invert prose-lg max-w-none text-neutral-300">
                <p className="whitespace-pre-line leading-relaxed">
                  {cat.descripcion || cat.descripcionCorta || "No hay una descripción detallada disponible para este evento."}
                </p>
              </div>
            </div>

            {/* Secciones de Detalles */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t border-neutral-800">
              {cat.dirigidoA && (
                <div className="bg-neutral-900/50 p-6 rounded-2xl border border-neutral-800/50">
                  <h3 className="text-lg font-bold text-neutral-50 mb-2">Dirigido a</h3>
                  <p className="text-neutral-400">{cat.dirigidoA}</p>
                </div>
              )}
              {cat.requisitos && (
                <div className="bg-neutral-900/50 p-6 rounded-2xl border border-neutral-800/50">
                  <h3 className="text-lg font-bold text-neutral-50 mb-2">Requisitos</h3>
                  <p className="text-neutral-400">{cat.requisitos}</p>
                </div>
              )}
              {cat.materiales && (
                <div className="bg-neutral-900/50 p-6 rounded-2xl border border-neutral-800/50 sm:col-span-2">
                  <h3 className="text-lg font-bold text-neutral-50 mb-2">Materiales Necesarios</h3>
                  <p className="text-neutral-400">{cat.materiales}</p>
                </div>
              )}
            </div>

            {/* Profesor */}
            <div className="bg-gradient-to-br from-neutral-900 to-neutral-950 p-8 rounded-3xl border border-neutral-800 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-8 opacity-5">
                <Star className="w-32 h-32" />
              </div>
              <h2 className="text-2xl font-bold text-[#E6D444] mb-2 relative z-10">Conoce a tu Profesor</h2>
              <h3 className="text-xl font-medium text-neutral-50 mb-4 relative z-10">{cat.profesorNombre}</h3>
              <p className="text-neutral-400 leading-relaxed relative z-10">
                {cat.profesorResena || "Un destacado profesional de nuestra institución educativa."}
              </p>
            </div>

          </div>

          {/* Columna Derecha: Tarjeta de Inscripción (Sticky) */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 bg-neutral-900 border border-neutral-800 rounded-3xl p-6 shadow-2xl">
              <h3 className="text-2xl font-bold text-neutral-50 mb-6 pb-4 border-b border-neutral-800">
                Detalles Prácticos
              </h3>

              <div className="space-y-6 mb-8">
                <div className="flex items-start gap-4">
                  <div className="bg-[#2B3A67]/30 p-3 rounded-xl">
                    <Calendar className="w-6 h-6 text-[#E6D444]" />
                  </div>
                  <div>
                    <p className="text-sm text-neutral-400">Fecha de Inicio</p>
                    <p className="font-medium text-neutral-200 capitalize">{fechaStr}</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="bg-[#2B3A67]/30 p-3 rounded-xl">
                    <Clock className="w-6 h-6 text-[#E6D444]" />
                  </div>
                  <div>
                    <p className="text-sm text-neutral-400">Horario</p>
                    <p className="font-medium text-neutral-200">{horaStr} hrs</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="bg-[#2B3A67]/30 p-3 rounded-xl">
                    <Users className="w-6 h-6 text-[#E6D444]" />
                  </div>
                  <div>
                    <p className="text-sm text-neutral-400">Disponibilidad</p>
                    <p className="font-medium text-neutral-200">
                      {disponible ? `${convocatoria.cuposDisponibles} cupos libres` : 'Lista de espera'}
                      <span className="text-xs text-neutral-500 block">({inscritos} inscritos)</span>
                    </p>
                  </div>
                </div>
              </div>

              {/* Client Component that holds the Modal logic */}
              <EventDetailClient 
                convocatoriaId={convocatoria.id.toString()}
                titulo={cat.nombre}
                disponible={disponible}
              />
              
            </div>
          </div>

        </div>
      </div>
    </main>
  );
}
