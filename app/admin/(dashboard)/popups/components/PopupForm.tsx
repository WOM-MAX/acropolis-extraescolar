'use client';

import { useState } from 'react';
import Link from 'next/link';

interface PopupData {
  id?: number;
  titulo: string;
  contenido: string;
  imagenUrl: string | null;
  tipo: string;
  botonTexto: string | null;
  botonUrl: string | null;
  fechaInicio: string;
  fechaFin: string;
  activo: boolean;
  frecuencia: string;
  prioridad: number;
  posicion: string;
  estiloImagen: string;
  colorFondo: string;
  colorTexto: string;
  colorBoton: string;
  tamanoTitulo: string;
}

export default function PopupForm({
  initialData,
  action,
}: {
  initialData?: PopupData;
  action: (formData: FormData) => Promise<void>;
}) {
  const [loading, setLoading] = useState(false);

  const defaultStartDate = new Date().toISOString().split('T')[0];
  const defaultEndDate = new Date();
  defaultEndDate.setDate(defaultEndDate.getDate() + 7);
  const defaultEndDateStr = defaultEndDate.toISOString().split('T')[0];

  const data = initialData || {
    titulo: '',
    contenido: '',
    imagenUrl: '',
    tipo: 'info',
    botonTexto: '',
    botonUrl: '',
    fechaInicio: defaultStartDate,
    fechaFin: defaultEndDateStr,
    activo: true,
    frecuencia: 'una_vez',
    prioridad: 5,
    posicion: 'inferior-derecha',
    estiloImagen: 'encabezado',
    colorFondo: '#ffffff',
    colorTexto: '#111827',
    colorBoton: '#2B3A67',
    tamanoTitulo: 'md',
  };

  const [activo, setActivo] = useState(data.activo);
  const [contenido, setContenido] = useState(data.contenido);
  const [colorFondo, setColorFondo] = useState(data.colorFondo);
  const [colorTexto, setColorTexto] = useState(data.colorTexto);
  const [colorBoton, setColorBoton] = useState(data.colorBoton || '#2B3A67');

  const inputClass = "w-full rounded-xl border border-neutral-700 bg-neutral-800 px-4 py-3 text-sm text-neutral-100 outline-none transition-all placeholder:text-neutral-500 focus:border-[var(--color-institucional)] focus:ring-2 focus:ring-[var(--color-institucional)]/20";

  return (
    <form
      action={async (formData) => {
        setLoading(true);
        formData.set('activo', activo.toString());
        formData.set('contenido', contenido);
        await action(formData);
      }}
      className="rounded-2xl bg-neutral-900 border border-neutral-800 p-6 lg:p-8"
    >
      <div className="mb-8 grid gap-6 md:grid-cols-2">
        <div className="md:col-span-2">
          <h3 className="mb-4 text-lg font-bold text-neutral-100 border-b border-neutral-800 pb-2">Contenido Principal</h3>
        </div>

        {/* Título */}
        <div className="md:col-span-2">
          <label className="mb-1.5 block text-sm font-medium text-neutral-300">
            Título del Popup *
          </label>
          <input
            name="titulo"
            defaultValue={data.titulo}
            required
            maxLength={80}
            className={inputClass}
            placeholder="Ej: ¡Nuevo Taller de Robótica!"
          />
        </div>

        {/* Contenido */}
        <div className="md:col-span-2">
          <label className="mb-1.5 block text-sm font-medium text-neutral-300">
            Contenido del Mensaje *
          </label>
          <textarea
            value={contenido}
            onChange={(e) => setContenido(e.target.value)}
            rows={4}
            className={inputClass}
            placeholder="Escriba el detalle del mensaje aquí..."
          />
        </div>

        {/* Imagen URL */}
        <div className="md:col-span-2">
          <label className="mb-1.5 block text-sm font-medium text-neutral-300">
            URL de Imagen (Opcional)
          </label>
          <input
            name="imagenUrl"
            defaultValue={data.imagenUrl || ''}
            className={inputClass}
            placeholder="https://res.cloudinary.com/..."
          />
        </div>

        {/* CTA */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-neutral-300">
            Texto del Botón CTA (Opcional)
          </label>
          <input
            name="botonTexto"
            defaultValue={data.botonTexto || ''}
            className={inputClass}
            placeholder="Ej: Ver más detalles"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-neutral-300">
            URL del Botón CTA (Opcional)
          </label>
          <input
            name="botonUrl"
            type="url"
            defaultValue={data.botonUrl || ''}
            className={inputClass}
            placeholder="https://extraescolar.acropolis.cl/evento/1"
          />
        </div>
      </div>

      <div className="mb-8 grid gap-6 md:grid-cols-2">
        <div className="md:col-span-2">
          <h3 className="mb-4 text-lg font-bold text-neutral-100 border-b border-neutral-800 pb-2">Apariencia y Posicionamiento</h3>
        </div>

        {/* Posicion */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-neutral-300">Posición en Pantalla *</label>
          <select name="posicion" defaultValue={data.posicion} required className={inputClass}>
            <option value="centro-modal">Modal Central (Para Urgencias)</option>
            <option value="inferior-derecha">Inferior Derecha (Discreto)</option>
            <option value="inferior-izquierda">Inferior Izquierda</option>
            <option value="banner-superior">Banner Superior</option>
            <option value="banner-inferior">Banner Inferior</option>
          </select>
        </div>

        {/* Estilo de Imagen */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-neutral-300">Estilo de Imagen *</label>
          <select name="estiloImagen" defaultValue={data.estiloImagen} required className={inputClass}>
            <option value="encabezado">Encabezado (Sobre el texto)</option>
            <option value="fondo">Como Fondo (Cubre toda la tarjeta)</option>
            <option value="solo-imagen">Solo Imagen</option>
            <option value="oculta">Ocultar Imagen</option>
          </select>
        </div>

        {/* Tamaño Título */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-neutral-300">Tamaño del Título *</label>
          <select name="tamanoTitulo" defaultValue={data.tamanoTitulo} required className={inputClass}>
            <option value="sm">Pequeño</option>
            <option value="md">Mediano (Normal)</option>
            <option value="lg">Grande</option>
            <option value="xl">Extra Grande</option>
          </select>
        </div>

        <div></div>

        {/* Colores */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-neutral-300">Color de Fondo *</label>
          <div className="flex items-center gap-3">
            <input
              type="color"
              name="colorFondo"
              value={colorFondo}
              onChange={(e) => setColorFondo(e.target.value)}
              className="h-10 w-12 cursor-pointer rounded-lg border border-neutral-700 bg-neutral-800 p-1"
            />
            <span className="text-sm text-neutral-400">{colorFondo}</span>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-neutral-300">Color del Texto *</label>
          <div className="flex items-center gap-3">
            <input
              type="color"
              name="colorTexto"
              value={colorTexto}
              onChange={(e) => setColorTexto(e.target.value)}
              className="h-10 w-12 cursor-pointer rounded-lg border border-neutral-700 bg-neutral-800 p-1"
            />
            <span className="text-sm text-neutral-400">{colorTexto}</span>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-neutral-300">Color del Botón CTA *</label>
          <div className="flex items-center gap-3">
            <input
              type="color"
              name="colorBoton"
              value={colorBoton}
              onChange={(e) => setColorBoton(e.target.value)}
              className="h-10 w-12 cursor-pointer rounded-lg border border-neutral-700 bg-neutral-800 p-1"
            />
            <span className="text-sm text-neutral-400">{colorBoton}</span>
          </div>
        </div>
      </div>

      <div className="mb-8 grid gap-6 md:grid-cols-2">
        <div className="md:col-span-2">
          <h3 className="mb-4 text-lg font-bold text-neutral-100 border-b border-neutral-800 pb-2">Configuración Lógica</h3>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-neutral-300">Clasificación (Badge) *</label>
          <select name="tipo" defaultValue={data.tipo} required className={inputClass}>
            <option value="info">Información</option>
            <option value="urgente">Urgente</option>
            <option value="evento">Evento</option>
            <option value="taller">Taller</option>
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-neutral-300">Frecuencia de visualización *</label>
          <select name="frecuencia" defaultValue={data.frecuencia} required className={inputClass}>
            <option value="siempre">Siempre (cada vez que visita)</option>
            <option value="una_vez">Solo una vez por usuario</option>
            <option value="una_vez_por_dia">Una vez al día por usuario</option>
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-neutral-300">Fecha de Inicio *</label>
          <input name="fechaInicio" type="date" defaultValue={data.fechaInicio} required className={inputClass} />
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium text-neutral-300">Fecha de Fin *</label>
          <input name="fechaFin" type="date" defaultValue={data.fechaFin} required className={inputClass} />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-neutral-300">Prioridad (1-10, mayor gana) *</label>
          <input name="prioridad" type="number" min={1} max={10} defaultValue={data.prioridad} required className={inputClass} />
        </div>

        <div className="flex items-center pt-8">
          <label className="flex cursor-pointer items-center gap-3">
            <input
              type="checkbox"
              checked={activo}
              onChange={(e) => setActivo(e.target.checked)}
              className="h-5 w-5 rounded border-neutral-600 text-[var(--color-institucional)] focus:ring-[var(--color-institucional)]"
            />
            <span className="text-sm font-medium text-neutral-200">
              Popup Activo
            </span>
          </label>
        </div>
      </div>

      <div className="mt-8 flex gap-4">
        <button
          type="submit"
          disabled={loading}
          className="rounded-xl bg-[var(--color-institucional)] px-8 py-3 text-sm font-semibold text-white shadow-md transition-all hover:-translate-y-0.5 hover:bg-[var(--color-institucional-light)] hover:shadow-lg disabled:opacity-50 disabled:hover:translate-y-0"
        >
          {loading ? 'Guardando...' : 'Guardar Popup'}
        </button>
        <Link
          href="/admin/popups"
          className="rounded-xl bg-neutral-800 px-8 py-3 text-sm font-semibold text-neutral-300 transition-colors hover:bg-neutral-700"
        >
          Cancelar
        </Link>
      </div>
    </form>
  );
}
