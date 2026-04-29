"use client"

import { Star, Calendar, Clock, MapPin, Users } from "lucide-react"
import Link from "next/link"

const TIPO_COLORS: Record<string, string> = {
  TALLER: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
  CURSO: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
  CONVERSATORIO: 'bg-violet-500/20 text-violet-300 border-violet-500/30',
  RECITAL: 'bg-pink-500/20 text-pink-300 border-pink-500/30',
  CAMPEONATO: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
  OTRO: 'bg-neutral-500/20 text-neutral-300 border-neutral-500/30',
};

const TIPO_LABELS: Record<string, string> = {
  TALLER: '🔧 Taller',
  CURSO: '📖 Curso',
  CONVERSATORIO: '🎤 Conversatorio',
  RECITAL: '🎵 Recital',
  CAMPEONATO: '🏆 Campeonato',
  OTRO: '📌 Otro',
};

const NIVEL_LABELS: Record<string, string> = {
  TODOS: 'Todos los niveles',
  BASICO: 'Básico',
  INTERMEDIO: 'Intermedio',
  AVANZADO: 'Avanzado',
};

const NIVEL_COLORS: Record<string, string> = {
  TODOS: 'bg-neutral-700/50 text-neutral-300',
  BASICO: 'bg-green-500/15 text-green-300',
  INTERMEDIO: 'bg-yellow-500/15 text-yellow-300',
  AVANZADO: 'bg-red-500/15 text-red-300',
};

export interface EventCardProps {
  id: string
  titulo: string
  descripcionCorta?: string
  tipoActividad?: string
  nivel?: string
  imagen?: string
  profesorNombre: string
  profesorResena: string
  fechaInicio: string
  horario: string
  ubicacion: string
  cuposTotales: number
  cuposDisponibles: number
}

export function EventCard({
  id,
  titulo,
  descripcionCorta,
  tipoActividad,
  nivel,
  imagen,
  profesorNombre,
  profesorResena,
  fechaInicio,
  horario,
  ubicacion,
  cuposTotales,
  cuposDisponibles,
}: EventCardProps) {
  const inscritos = cuposTotales - cuposDisponibles
  const disponible = cuposDisponibles > 0
  const tipoColor = TIPO_COLORS[tipoActividad || 'OTRO'] || TIPO_COLORS.OTRO;
  const tipoLabel = TIPO_LABELS[tipoActividad || 'OTRO'] || `📌 ${tipoActividad}`;
  const nivelLabel = NIVEL_LABELS[nivel || 'TODOS'] || NIVEL_LABELS.TODOS;
  const nivelColor = NIVEL_COLORS[nivel || 'TODOS'] || NIVEL_COLORS.TODOS;

  return (
    <div className="group bg-neutral-900 rounded-2xl overflow-hidden border border-neutral-800 hover:border-[#E6D444]/30 shadow-lg hover:shadow-[#E6D444]/10 transition-all duration-300 hover:scale-[1.02] flex flex-col">
      {/* Imagen */}
      <div className="relative h-48 overflow-hidden bg-neutral-800">
        {imagen ? (
          <img
            src={imagen}
            alt={titulo}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#2B3A67] to-[#1E2A4A] flex items-center justify-center">
            <span className="text-4xl opacity-50">
              {tipoActividad === 'TALLER' ? '🔧' : tipoActividad === 'CURSO' ? '📖' : tipoActividad === 'RECITAL' ? '🎵' : '📚'}
            </span>
          </div>
        )}
        {/* Badges superpuestos sobre la imagen */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold backdrop-blur-md border ${tipoColor}`}>
            {tipoLabel}
          </span>
          {nivel && nivel !== 'TODOS' && (
            <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium backdrop-blur-md ${nivelColor}`}>
              {nivelLabel}
            </span>
          )}
        </div>
        {/* Badge de disponibilidad */}
        <div className="absolute top-3 right-3">
          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium backdrop-blur-md ${
            disponible ? 'bg-green-500/20 text-green-300' : 'bg-red-500/20 text-red-300'
          }`}>
            {disponible ? '✓ Disponible' : 'Agotado'}
          </span>
        </div>
      </div>

      {/* Contenido */}
      <div className="p-5 flex flex-col flex-1">
        {/* Título */}
        <h3 className="text-xl font-bold text-neutral-50 mb-1.5 group-hover:text-[#E6D444] transition-colors">
          {titulo}
        </h3>

        {/* Descripción corta */}
        {descripcionCorta && (
          <p className="text-sm text-neutral-400 mb-3 leading-relaxed">
            {descripcionCorta}
          </p>
        )}

        {/* Profesor */}
        <div className="bg-neutral-800/50 rounded-xl p-3 mb-4 border border-neutral-800">
          <p className="text-sm font-semibold text-neutral-200">{profesorNombre}</p>
          <p className="text-xs text-neutral-400">{profesorResena}</p>
        </div>

        {/* Info del evento */}
        <div className="space-y-1.5 text-sm text-neutral-400 mb-4">
          <div className="flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5 text-[#E6D444]" />
            <span>{fechaInicio}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-3.5 h-3.5 text-[#E6D444]" />
            <span>{horario}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5 text-[#E6D444]" />
            <span>{ubicacion}</span>
          </div>
          <div className="flex items-center gap-2">
            <Users className="w-3.5 h-3.5 text-[#E6D444]" />
            <span>{inscritos} / {cuposTotales} inscritos</span>
          </div>
        </div>

        {/* CTA */}
        <div className="mt-auto">
          <Link href={`/evento/${id}`}>
            <button
              className={`w-full py-3 px-4 rounded-xl font-bold text-sm tracking-wide transition-all duration-200 flex items-center justify-center gap-2 ${
                disponible
                  ? 'bg-[#E6D444] text-neutral-950 hover:bg-[#c9b83b] hover:shadow-lg hover:shadow-[#E6D444]/20 active:scale-[0.98]'
                  : 'bg-neutral-800 text-neutral-300 hover:bg-neutral-700 active:scale-[0.98]'
              }`}
            >
              <Star className="w-4 h-4" />
              Ver Detalles
            </button>
          </Link>
        </div>
      </div>
    </div>
  )
}
