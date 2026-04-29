import { db } from "@/lib/db"
import { campanas, catalogo, convocatorias } from "@/lib/db/schema"
import { eq, desc, and, asc } from "drizzle-orm"
import { SliderVIP } from "@/components/public/SliderVIP"
import { EventGrid } from "@/components/public/EventGrid"
import { Settings } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { getConfiguracion } from "@/app/actions/configuracion"

export const dynamic = 'force-dynamic';

export default async function Home() {
  const config = await getConfiguracion();
  
  // 1. Slider Inteligente: destacadas primero, luego por fecha más próxima
  const sliderConvocatorias = await db
    .select({
      id: convocatorias.id,
      titulo: catalogo.nombre,
      descripcion: catalogo.descripcionCorta,
      imagenUrl: catalogo.imagen,
      tipoActividad: catalogo.tipoActividad,
      destacado: convocatorias.destacado,
      fechaInicio: convocatorias.fechaInicio,
    })
    .from(convocatorias)
    .innerJoin(catalogo, eq(convocatorias.catalogoId, catalogo.id))
    .where(and(
      eq(convocatorias.estado, 'ABIERTA'),
      eq(convocatorias.destacado, true)
    ))
    .orderBy(asc(convocatorias.fechaInicio))
    .limit(5)

  const defaultImage = "https://images.unsplash.com/photo-1511632765486-a01980e01a18?q=80&w=2070&auto=format&fit=crop";

  const slides = sliderConvocatorias.length > 0 
    ? sliderConvocatorias.map(c => ({
        id: c.id.toString(),
        titulo: c.titulo,
        descripcion: c.descripcion || "¡Únete a nuestros talleres extraescolares!",
        imagenUrl: c.imagenUrl || defaultImage,
        tipoActividad: c.tipoActividad,
        fechaInicio: c.fechaInicio.toLocaleDateString('es-CL', { day: 'numeric', month: 'long', year: 'numeric' }),
      }))
    : [{
        id: "default",
        titulo: "Actividades Extraescolares",
        descripcion: "Descubre tus talentos en el Colegio Acrópolis",
        imagenUrl: defaultImage,
      }]

  // 2. Campañas activas (para tabs de filtro)
  const campanasActivas = await db
    .select({ id: campanas.id, nombre: campanas.nombre })
    .from(campanas)
    .where(eq(campanas.activa, true))

  // 3. Convocatorias ABIERTAS con datos enriquecidos del catálogo
  const convocatoriasAbiertas = await db
    .select({
      id: convocatorias.id,
      titulo: catalogo.nombre,
      descripcionCorta: catalogo.descripcionCorta,
      tipoActividad: catalogo.tipoActividad,
      nivel: catalogo.nivel,
      imagen: catalogo.imagen,
      profesorNombre: catalogo.profesorNombre,
      profesorResena: catalogo.profesorResena,
      campanaId: convocatorias.campanaId,
      campanaNombre: campanas.nombre,
      fechaInicio: convocatorias.fechaInicio,
      fechaFin: convocatorias.fechaFin,
      cuposTotales: convocatorias.cuposTotales,
      cuposDisponibles: convocatorias.cuposDisponibles,
    })
    .from(convocatorias)
    .innerJoin(catalogo, eq(convocatorias.catalogoId, catalogo.id))
    .innerJoin(campanas, eq(convocatorias.campanaId, campanas.id))
    .where(and(
      eq(convocatorias.estado, 'ABIERTA'),
      eq(campanas.activa, true)
    ))
    .orderBy(desc(convocatorias.fechaInicio))

  // Formatear datos para el EventGrid
  const eventosFormat = convocatoriasAbiertas.map(conv => {
    const fechaFormat = conv.fechaInicio.toLocaleDateString('es-CL', { 
      day: 'numeric', month: 'long', year: 'numeric' 
    })
    const horaInicio = conv.fechaInicio.toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' })
    const horaFin = conv.fechaFin.toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' })

    return {
      id: conv.id.toString(),
      titulo: conv.titulo,
      descripcionCorta: conv.descripcionCorta || undefined,
      tipoActividad: conv.tipoActividad,
      nivel: conv.nivel,
      imagen: conv.imagen || undefined,
      profesorNombre: conv.profesorNombre,
      profesorResena: conv.profesorResena || "Profesor destacado del Colegio Acrópolis.",
      campanaId: conv.campanaId,
      campanaNombre: conv.campanaNombre,
      fechaInicio: fechaFormat,
      horario: `${horaInicio} a ${horaFin} hrs`,
      ubicacion: "Sede Principal",
      cuposTotales: conv.cuposTotales,
      cuposDisponibles: conv.cuposDisponibles,
    }
  })

  return (
    <main className="min-h-screen bg-neutral-950 flex flex-col">
      {/* Header Premium Institucional */}
      <header className="sticky top-0 z-40 w-full bg-[#131B32]/95 backdrop-blur-xl border-b border-[#E6D444]/20 shadow-lg shadow-black/30">
        <div className="container mx-auto px-4 h-24 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="drop-shadow-lg">
              <Image
                src="/logo.png"
                alt="Escudo Colegio Acrópolis"
                width={72}
                height={72}
                className="w-auto h-auto object-contain"
                priority
              />
            </div>
            <div className="flex flex-col justify-center">
              <span className="text-white font-light text-sm tracking-[0.2em] uppercase">
                COLEGIO ACRÓPOLIS
              </span>
              <span className="text-[#E6D444] text-[10px] font-light tracking-[0.3em] uppercase mt-0.5">
                EXTRAESCOLAR
              </span>
            </div>
          </div>
          <nav>
            <Link
              href="/admin/login"
              title="Administración"
              className="p-2.5 rounded-lg text-white/40 hover:text-[#E6D444] hover:bg-white/5 transition-all duration-200"
            >
              <Settings className="w-6 h-6" />
            </Link>
          </nav>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8 sm:py-12 flex-1 space-y-16">
        {/* Sección Hero Slider */}
        <section className="animate-fade-in-up">
          <SliderVIP slides={slides} />
        </section>

        {/* Sección Parrilla de Eventos */}
        <section className="animate-fade-in-up-delay-2">
          <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h2 className="text-3xl font-extrabold tracking-tight text-neutral-50 mb-2">
                Próximos Eventos
              </h2>
              <p className="text-neutral-400">
                Reserva tu cupo en las actividades extraescolares disponibles.
              </p>
            </div>
          </div>

          <EventGrid
            eventos={eventosFormat}
            campanasActivas={campanasActivas.map(c => ({ id: c.id, nombre: c.nombre }))}
          />
        </section>
      </div>

      {/* Footer Premium Estilo Monticello */}
      <footer className="relative bg-neutral-950 mt-auto border-t border-[#E6D444]/30 overflow-hidden">
        {/* Imagen de fondo dinámica con filtro oscuro suave */}
        {(config?.footerImagen || "/footer-bg.webp") ? (
          <div className="absolute inset-0 z-0">
            <img src={config?.footerImagen || "/footer-bg.webp"} alt="Fondo" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-neutral-950/85" />
          </div>
        ) : (
          <div className="absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_bottom,_var(--tw-gradient-stops))] from-[#131B32]/30 via-neutral-950 to-neutral-950 pointer-events-none" />
        )}
        
        <div className="relative z-10 container mx-auto px-4 pt-16 pb-8">
          <div className="flex flex-col-reverse md:flex-row justify-between items-center md:items-start gap-12 mb-12">
            
            {/* Columna Izquierda: Redes, Contacto y Enlaces */}
            <div className="flex flex-col items-center md:items-start gap-6">
              
              {/* Redes Sociales */}
              <div className="flex gap-4">
                {config?.facebookUrl && (
                  <a href={config.facebookUrl} target="_blank" rel="noopener noreferrer" className="w-10 h-10 flex items-center justify-center bg-[#3b5998] hover:bg-[#2d4373] text-white transition-colors">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" /></svg>
                  </a>
                )}
                {config?.instagramUrl && (
                  <a href={config.instagramUrl} target="_blank" rel="noopener noreferrer" className="w-10 h-10 flex items-center justify-center bg-[#C13584] hover:bg-[#833AB4] text-white transition-colors">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" /></svg>
                  </a>
                )}
              </div>

              {/* Info de Contacto */}
              <div className="flex flex-col md:flex-row gap-4 md:gap-8 text-neutral-300 font-medium tracking-wide">
                <span className="hover:text-[#E6D444] transition-colors">{config?.email || "contacto@acropolis.cl"}</span>
                <span className="hidden md:inline text-[#E6D444]">•</span>
                <span className="hover:text-[#E6D444] transition-colors">{config?.telefono || "+56 9 0000 0000"}</span>
              </div>
              <p className="text-neutral-500 text-sm">{config?.direccion || "Dirección del Colegio"}</p>

              {/* Copyright */}
              <div className="mt-4 text-xs text-neutral-500 font-medium">
                Colegio Acrópolis Extraescolar © {new Date().getFullYear()} Todos los derechos reservados
              </div>
            </div>

            {/* Columna Derecha: Logo Prominente Estilo Monticello */}
            <div className="flex flex-col items-center gap-3">
              <div className="drop-shadow-[0_0_15px_rgba(230,212,68,0.3)]">
                <Image
                  src="/logo.png"
                  alt="Escudo Colegio Acrópolis"
                  width={110}
                  height={110}
                  className="w-auto h-auto object-contain"
                />
              </div>
              <div className="text-center mt-2">
                <p className="text-white font-light text-sm tracking-[0.2em]">COLEGIO ACRÓPOLIS</p>
                <p className="text-[#E6D444] text-[10px] font-light tracking-[0.3em] uppercase mt-1">EXTRAESCOLAR</p>
              </div>
            </div>
            
          </div>
        </div>
      </footer>
    </main>
  )
}
