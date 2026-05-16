import { db } from "@/lib/db"
import { campanas, catalogo, convocatorias } from "@/lib/db/schema"
import { eq, desc, and, asc } from "drizzle-orm"
import { SliderVIP } from "@/components/public/SliderVIP"
import { EventGrid } from "@/components/public/EventGrid"
import { Settings, MapPin, Mail, Phone } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { getConfiguracion } from "@/app/actions/configuracion"

import { unstable_cache } from "next/cache"

export const revalidate = 3600; // Refresca el caché cada 1 hora (3600s)

const getCachedHomeData = unstable_cache(
  async () => {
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
      .limit(5);

    // 2. Campañas activas (para tabs de filtro)
    const campanasActivas = await db
      .select({ 
        id: campanas.id, 
        nombre: campanas.nombre,
        descripcion: campanas.descripcion,
        imagen: campanas.imagen
      })
      .from(campanas)
      .where(eq(campanas.activa, true));

    // 3. Convocatorias ABIERTAS con datos enriquecidos del catálogo
    const convocatoriasAbiertas = await db
      .select({
        id: convocatorias.id,
        titulo: catalogo.nombre,
        descripcion: catalogo.descripcion,
        tipoActividad: catalogo.tipoActividad,
        nivel: catalogo.nivel,
        imagen: catalogo.imagen,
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
      .orderBy(desc(convocatorias.fechaInicio));

    return { sliderConvocatorias, campanasActivas, convocatoriasAbiertas };
  },
  ['extraescolar-home-data'],
  { revalidate: 3600, tags: ['extraescolar-home'] }
);

export default async function Home() {
  const config = await getConfiguracion();
  
  const { sliderConvocatorias, campanasActivas, convocatoriasAbiertas } = await getCachedHomeData();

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
      }];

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
      descripcion: conv.descripcion || undefined,
      tipoActividad: conv.tipoActividad,
      nivel: conv.nivel,
      imagen: conv.imagen || undefined,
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
                Nuestras Campañas
              </h2>
              <p className="text-neutral-400">
                Reserva tu cupo en las actividades extraescolares disponibles.
              </p>
            </div>
          </div>

          <EventGrid
            eventos={eventosFormat}
            campanasActivas={campanasActivas}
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
            {/* Columna Izquierda: Redes, Contacto y Enlaces */}
            <div className="flex flex-col items-center md:items-start gap-8">
              
              {/* Info de Contacto Estructurada */}
              <div className="flex flex-col gap-4 text-neutral-300 font-medium tracking-wide">
                
                {/* Correos */}
                {(config?.emails as any[] || []).length > 0 && (
                  <div className="flex flex-col gap-2">
                    {(config?.emails as any[] || []).map((e: any, i: number) => (
                      <div key={`email-${i}`} className="flex items-center gap-3">
                        <Mail className="w-5 h-5 text-[#E6D444]" />
                        <span className="hover:text-[#E6D444] transition-colors">{e.value}</span>
                      </div>
                    ))}
                  </div>
                )}
                
                {/* Teléfonos */}
                {(config?.telefonos as any[] || []).length > 0 && (
                  <div className="flex flex-col gap-2">
                    {(config?.telefonos as any[] || []).map((t: any, i: number) => (
                      <div key={`tel-${i}`} className="flex items-center gap-3">
                        <Phone className="w-5 h-5 text-[#E6D444]" />
                        <span className="hover:text-[#E6D444] transition-colors">{t.value}</span>
                      </div>
                    ))}
                  </div>
                )}
                
                {/* Dirección */}
                <div className="flex items-start gap-3 mt-2">
                  <MapPin className="w-5 h-5 text-[#E6D444] shrink-0 mt-0.5" />
                  <p className="text-neutral-300">
                    {config?.direccion || "Ángel Pimentel 01003, Puente Alto, Santiago."}
                  </p>
                </div>
              </div>

              {/* Redes Sociales */}
              <div className="flex gap-3">
                {(config?.redesSociales as any[] || []).map((red: any, i: number) => {
                  const rName = (red.red || "").toLowerCase();
                  return (
                    <a key={i} href={red.url} target="_blank" rel="noopener noreferrer" className="w-12 h-12 flex items-center justify-center bg-white/5 border border-white/10 hover:bg-[#E6D444]/20 hover:border-[#E6D444]/50 text-white hover:text-[#E6D444] transition-all rounded-xl shadow-lg">
                      {rName === 'instagram' && (
                        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
                          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
                          <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
                        </svg>
                      )}
                      {rName === 'facebook' && (
                        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path>
                        </svg>
                      )}
                      {rName === 'twitter' && (
                        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z"></path>
                        </svg>
                      )}
                      {rName === 'youtube' && (
                        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"></path>
                          <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"></polygon>
                        </svg>
                      )}
                      {rName === 'tiktok' && (
                        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                          <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1.04-.1z"/>
                        </svg>
                      )}
                      {!['instagram','facebook','twitter','youtube','tiktok'].includes(rName) && (
                        <span className="text-sm font-bold uppercase">{rName[0]}</span>
                      )}
                    </a>
                  )
                })}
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

          {/* Copyright Centrado (Fila Inferior) */}
          <div className="border-t border-neutral-800/50 pt-6 mt-8 flex justify-center">
            <p className="text-xs text-neutral-500 font-medium text-center">
              Colegio Acrópolis Extraescolar © {new Date().getFullYear()} Todos los derechos reservados
            </p>
          </div>
        </div>
      </footer>
    </main>
  )
}
