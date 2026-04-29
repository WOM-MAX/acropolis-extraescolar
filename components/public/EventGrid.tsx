"use client"

import * as React from "react"
import { EventCard, EventCardProps } from "./EventCard"
import { CampaignTabs } from "./CampaignTabs"

export interface EventData extends EventCardProps {
  campanaId?: number
  campanaNombre?: string
}

interface EventGridProps {
  eventos: EventData[]
  campanasActivas?: { id: number; nombre: string }[]
}

export function EventGrid({ eventos, campanasActivas = [] }: EventGridProps) {
  const [activeCampaign, setActiveCampaign] = React.useState<number | null>(null)

  const filteredEventos = activeCampaign === null
    ? eventos
    : eventos.filter(e => e.campanaId === activeCampaign)

  return (
    <>
      {/* Tabs de campaña (solo si hay 2+) */}
      <CampaignTabs
        campanas={campanasActivas}
        activeId={activeCampaign}
        onSelect={setActiveCampaign}
      />

      {filteredEventos.length === 0 ? (
        <div className="flex justify-center p-12 text-neutral-400 bg-neutral-900 rounded-2xl border border-neutral-800">
          No hay eventos disponibles en este momento.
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
    </>
  )
}
