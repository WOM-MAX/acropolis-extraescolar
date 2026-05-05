"use client"

import * as React from "react"
import { EventCard, EventCardProps } from "./EventCard"
import { ChevronLeft, ArrowRight } from "lucide-react"

export interface EventData extends EventCardProps {
  campanaId?: number
  campanaNombre?: string
}

export interface CampanaData {
  id: number
  nombre: string
  descripcion?: string | null
  imagen?: string | null
}

interface EventGridProps {
  eventos: EventData[]
  campanasActivas?: CampanaData[]
}

export function EventGrid({ eventos, campanasActivas = [] }: EventGridProps) {
  const [activeCampaign, setActiveCampaign] = React.useState<number | null>(null)

  // Si no hay campaña seleccionada, mostramos las campañas como tarjetas
  if (activeCampaign === null) {
    if (campanasActivas.length === 0) {
      return (
        <div className="flex justify-center p-12 text-neutral-400 bg-neutral-900 rounded-2xl border border-neutral-800">
          No hay campañas activas en este momento.
        </div>
      )
    }

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {campanasActivas.map((campana, idx) => (
          <div
            key={campana.id}
            onClick={() => setActiveCampaign(campana.id)}
            className="group cursor-pointer relative rounded-2xl overflow-hidden bg-neutral-900 border border-neutral-800 hover:border-[#E6D444]/50 transition-all duration-300 shadow-lg animate-fade-in-up"
            style={{ animationDelay: `${idx * 0.1}s` }}
          >
            <div className="aspect-[21/9] relative w-full overflow-hidden bg-[#0A0F1A]">
              {campana.imagen ? (
                <img 
                  src={campana.imagen} 
                  alt={campana.nombre}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              ) : (
                <div className="w-full h-full bg-[#0A0F1A] flex items-center justify-center">
                  <span className="text-neutral-500">Sin imagen</span>
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-neutral-950 via-neutral-950/20 to-transparent" />
            </div>
            <div className="absolute bottom-0 left-0 w-full p-6 flex items-end justify-between">
              <div>
                <h3 className="text-2xl font-bold text-white mb-2 group-hover:text-[#E6D444] transition-colors">{campana.nombre}</h3>
                {campana.descripcion && (
                  <p className="text-neutral-400 text-sm line-clamp-2 max-w-[80%]">
                    {campana.descripcion}
                  </p>
                )}
              </div>
              <div className="w-10 h-10 rounded-full bg-[#E6D444] text-neutral-950 flex items-center justify-center transform translate-x-4 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 transition-all duration-300">
                <ArrowRight className="w-5 h-5" />
              </div>
            </div>
          </div>
        ))}
      </div>
    )
  }

  // Si hay campaña seleccionada, mostramos los eventos
  const filteredEventos = eventos.filter(e => e.campanaId === activeCampaign)
  const campanaActual = campanasActivas.find(c => c.id === activeCampaign)

  return (
    <div className="animate-fade-in">
      <div className="mb-8 flex items-center justify-between border-b border-neutral-800 pb-4">
        <div>
          <button 
            onClick={() => setActiveCampaign(null)}
            className="inline-flex items-center text-sm font-bold bg-[#E6D444] text-neutral-950 hover:bg-[#E6D444]/90 px-4 py-2 rounded-lg transition-all mb-4 shadow-lg shadow-[#E6D444]/20"
          >
            <ChevronLeft className="w-4 h-4 mr-2" />
            Volver a campañas
          </button>
          <h3 className="text-3xl font-extrabold text-white">
            {campanaActual?.nombre}
          </h3>
        </div>
        <div className="text-sm text-neutral-500 bg-neutral-900 px-3 py-1 rounded-full border border-neutral-800">
          {filteredEventos.length} {filteredEventos.length === 1 ? 'actividad' : 'actividades'}
        </div>
      </div>

      {filteredEventos.length === 0 ? (
        <div className="flex justify-center p-12 text-neutral-400 bg-neutral-900 rounded-2xl border border-neutral-800">
          No hay eventos disponibles en esta campaña.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEventos.map((evento, idx) => (
            <div
              key={evento.id}
              className="animate-fade-in-up"
              style={{ animationDelay: `${idx * 0.08}s` }}
            >
              <EventCard {...evento} />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
