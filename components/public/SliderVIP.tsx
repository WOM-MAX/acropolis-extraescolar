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

export type SliderEffect = 'fade' | 'zoom' | 'slide' | 'flip' | 'blur' | 'puzzle';

const PuzzleBackground = ({ imageUrl }: { imageUrl: string }) => {
  const rows = 3;
  const cols = 4;
  const tiles = Array.from({ length: rows * cols });
  
  return (
    <div className="absolute inset-0 grid grid-cols-4 grid-rows-3 overflow-hidden">
      {tiles.map((_, i) => {
        const r = Math.floor(i / cols);
        const c = i % cols;
        const xPos = (c / (cols - 1)) * 100;
        const yPos = (r / (rows - 1)) * 100;
        
        return (
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0.5, x: (Math.random() - 0.5) * 300, y: (Math.random() - 0.5) * 300, rotate: (Math.random() - 0.5) * 90 }}
            animate={{ opacity: 1, scale: 1, x: 0, y: 0, rotate: 0 }}
            exit={{ opacity: 0, scale: 1.2, x: (Math.random() - 0.5) * 300, y: (Math.random() - 0.5) * 300, rotate: (Math.random() - 0.5) * 90 }}
            transition={{ duration: 0.8, delay: Math.random() * 0.3, ease: "backOut" }}
            className="w-full h-full bg-cover"
            style={{
              backgroundImage: `url(${imageUrl})`,
              backgroundPosition: `${xPos}% ${yPos}%`,
              backgroundSize: `${cols * 100}% ${rows * 100}%`
            }}
          />
        )
      })}
    </div>
  )
}

const EFFECT_VARIANTS = {
  fade: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
  },
  zoom: {
    initial: { opacity: 0, scale: 1.05 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.95 },
  },
  slide: {
    initial: { opacity: 0, x: 100 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -100 },
  },
  flip: {
    initial: { opacity: 0, rotateY: 90 },
    animate: { opacity: 1, rotateY: 0 },
    exit: { opacity: 0, rotateY: -90 },
  },
  blur: {
    initial: { opacity: 0, filter: "blur(10px)" },
    animate: { opacity: 1, filter: "blur(0px)" },
    exit: { opacity: 0, filter: "blur(10px)" },
  },
  puzzle: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
  }
};

export function SliderVIP({ 
  slides, 
  effect = 'zoom' // Aquí puedes cambiar el efecto por defecto: 'fade', 'zoom', 'slide', 'flip', 'blur'
}: { 
  slides: SlideData[],
  effect?: SliderEffect
}) {
  const [currentIndex, setCurrentIndex] = React.useState(0)
  const [currentEffect, setCurrentEffect] = React.useState<SliderEffect>(effect)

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
  const activeVariant = EFFECT_VARIANTS[currentEffect];

  return (
    <div className="relative w-full h-[400px] sm:h-[500px] overflow-hidden rounded-2xl bg-neutral-900 shadow-2xl border border-[#E6D444]/10 group">
      
      {/* Selector de efectos (Aparece al pasar el mouse por la esquina superior derecha) */}
      <div className="absolute top-4 right-4 z-50 opacity-0 group-hover:opacity-100 transition-opacity">
        <select 
          value={currentEffect}
          onChange={(e) => setCurrentEffect(e.target.value as SliderEffect)}
          className="bg-black/50 text-white text-xs px-2 py-1 rounded border border-white/20 backdrop-blur-md cursor-pointer outline-none"
        >
          <option value="fade">Efecto: Fade</option>
          <option value="zoom">Efecto: Zoom</option>
          <option value="slide">Efecto: Slide</option>
          <option value="flip">Efecto: Flip 3D</option>
          <option value="blur">Efecto: Blur</option>
          <option value="puzzle">Efecto: Puzzle (Piezas)</option>
        </select>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={activeVariant.initial}
          animate={activeVariant.animate}
          exit={activeVariant.exit}
          transition={{ duration: 0.6, ease: "easeInOut" }}
          className="absolute inset-0"
        >
          {/* Imagen de fondo */}
          {currentEffect === 'puzzle' ? (
            <PuzzleBackground imageUrl={currentSlide.imagenUrl} />
          ) : (
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url(${currentSlide.imagenUrl})` }}
            />
          )}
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
