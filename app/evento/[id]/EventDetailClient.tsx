"use client"

import { useState } from "react"
import { Star } from "lucide-react"
import { ModalInscripcion } from "@/components/public/ModalInscripcion"

export function EventDetailClient({
  convocatoriaId,
  titulo,
  disponible
}: {
  convocatoriaId: string
  titulo: string
  disponible: boolean
}) {
  const [isModalOpen, setIsModalOpen] = useState(false)

  return (
    <>
      <button
        onClick={() => setIsModalOpen(true)}
        disabled={!disponible}
        className={`w-full py-4 px-6 rounded-xl font-bold text-lg tracking-wide transition-all duration-300 flex items-center justify-center gap-3 ${
          disponible
            ? 'bg-[#E6D444] text-neutral-950 hover:bg-[#c9b83b] hover:shadow-2xl hover:shadow-[#E6D444]/30 hover:-translate-y-1 active:scale-[0.98]'
            : 'bg-neutral-800 text-neutral-500 cursor-not-allowed'
        }`}
      >
        <Star className="w-5 h-5" />
        {disponible ? 'Inscribirse Ahora' : 'Sin Cupos'}
      </button>

      <ModalInscripcion
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        convocatoriaId={convocatoriaId}
        tituloEvento={titulo}
      />
    </>
  )
}
