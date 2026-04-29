"use client"

import { useState } from "react"

interface CampaignTabsProps {
  campanas: { id: number; nombre: string }[]
  activeId: number | null
  onSelect: (id: number | null) => void
}

export function CampaignTabs({ campanas, activeId, onSelect }: CampaignTabsProps) {
  // Si solo hay 1 campaña, no mostrar tabs
  if (campanas.length <= 1) return null;

  return (
    <div className="flex flex-wrap gap-2 mb-6">
      <button
        onClick={() => onSelect(null)}
        className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 border ${
          activeId === null
            ? 'bg-[#E6D444] text-neutral-950 border-[#E6D444] shadow-md shadow-[#E6D444]/20'
            : 'bg-neutral-900 text-neutral-400 border-neutral-800 hover:border-neutral-700 hover:text-neutral-200'
        }`}
      >
        Todas
      </button>
      {campanas.map(c => (
        <button
          key={c.id}
          onClick={() => onSelect(c.id)}
          className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 border ${
            activeId === c.id
              ? 'bg-[#E6D444] text-neutral-950 border-[#E6D444] shadow-md shadow-[#E6D444]/20'
              : 'bg-neutral-900 text-neutral-400 border-neutral-800 hover:border-neutral-700 hover:text-neutral-200'
          }`}
        >
          {c.nombre}
        </button>
      ))}
    </div>
  )
}
