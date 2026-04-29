"use client"

import * as React from "react"
import { motion, AnimatePresence } from "framer-motion"
import { ChevronLeft, ChevronRight, Calendar } from "lucide-react"

const TIPO_LABELS: Record<string, { emoji: string; label: string }> = {
  TALLER: { emoji: '🔧', label: 'Taller' },
  CURSO: { emoji: '📖', label: 'Curso' },
  CONVERSATORIO: { emoji: '🎤', label: 'Conversatorio' },
  RECITAL: { emoji: '🎵', label: 'Recital' },
  CAMPEONATO: { emoji: '🏆', label: 'Campeonato' },
  OTRO: { emoji: '📌', label: 'Actividad' },
};

export interface SlideData {
  id: string
  titulo: string
  descripcion: string
  imagenUrl: string
  tipoActividad?: string
  fechaInicio?: string
}

export function SliderVIP({ slides }: { slides: SlideData[] }) {
  const [currentIndex, setCurrentIndex] = React.useState(0)

  React.useEffect(() => {
    if (slides.length <= 1) return
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % slides.length)
    }, 5000)
    return () => clearInterval(timer)
  }, [slides.length])

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % slides.length)
  }

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length)
  }

  if (!slides || slides.length === 0) {
    return (
      <div className="w-full h-[400px] sm:h-[500px] bg-neutral-900 rounded-2xl flex items-center justify-center border border-neutral-800">
        <p className="text-neutral-500">No hay actividades destacadas.</p>
      </div>
    )
  }

  const currentSlide = slides[currentIndex];
  const tipoInfo = TIPO_LABELS[currentSlide.tipoActividad || 'OTRO'] || TIPO_LABELS.OTRO;

  return (
    <div className="relative w-full h-[400px] sm:h-[500px] overflow-hidden rounded-2xl bg-neutral-900 shadow-2xl border border-[#E6D444]/10">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.7 }}
          className="absolute inset-0"
        >
          {/* Imagen de fondo */}
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${currentSlide.imagenUrl})` }}
          />
          {/* Overlay sutil para legibilidad del texto en la parte inferior */}
          <div className="absolute inset-x-0 bottom-0 h-3/4 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
          
          {/* Contenido */}
          <div className="absolute inset-0 flex flex-col justify-end p-8 sm:p-12 pb-16 sm:pb-20">
            {/* Etiqueta de tipo */}
            {currentSlide.tipoActividad && (
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
              >
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium bg-[#E6D444]/20 text-[#E6D444] border border-[#E6D444]/30 backdrop-blur-sm mb-4 drop-shadow-md">
                  {tipoInfo.emoji} {tipoInfo.label}
                </span>
              </motion.div>
            )}

            <motion.h2 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="text-3xl sm:text-5xl font-extrabold text-white mb-3 tracking-tight drop-shadow-[0_4px_4px_rgba(0,0,0,0.8)]"
            >
              {currentSlide.titulo}
            </motion.h2>
            <motion.p 
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="text-lg sm:text-xl text-white/95 font-medium max-w-2xl mb-3 drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]"
            >
              {currentSlide.descripcion}
            </motion.p>

            {/* Fecha */}
            {currentSlide.fechaInicio && (
              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="flex items-center gap-2 text-sm text-neutral-400"
              >
                <Calendar className="w-4 h-4 text-[#E6D444]" />
                <span>Inicio: {currentSlide.fechaInicio}</span>
              </motion.div>
            )}
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Controles */}
      {slides.length > 1 && (
        <>
          <button
            onClick={prevSlide}
            className="absolute left-4 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-[#2B3A67]/40 text-white hover:bg-[#2B3A67]/80 hover:text-[#E6D444] transition-all backdrop-blur-sm border border-white/10"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button
            onClick={nextSlide}
            className="absolute right-4 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-[#2B3A67]/40 text-white hover:bg-[#2B3A67]/80 hover:text-[#E6D444] transition-all backdrop-blur-sm border border-white/10"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
          
          {/* Indicadores */}
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
            {slides.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentIndex(idx)}
                className={`h-2.5 rounded-full transition-all duration-300 ${
                  idx === currentIndex ? "bg-[#E6D444] w-7" : "bg-white/40 w-2.5 hover:bg-white/60"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
