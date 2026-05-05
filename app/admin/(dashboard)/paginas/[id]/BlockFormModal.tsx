'use client';

import { useState } from 'react';
import { X } from 'lucide-react';

type BlockFormModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSave: (tipoBloque: string, configuracion: any) => Promise<void>;
  initialData?: {
    tipoBloque: string;
    configuracion: any;
  } | null;
};

const BLOCK_TYPES = [
  { value: 'HERO', label: 'Hero / Banner Principal', description: 'Sección con imagen, título y botón CTA' },
  { value: 'TEXTO', label: 'Bloque de Texto', description: 'Contenido de texto con título y párrafo' },
  { value: 'IMAGEN', label: 'Imagen Destacada', description: 'Imagen a ancho completo con caption opcional' },
  { value: 'CTA', label: 'Llamada a la Acción', description: 'Botón prominente con texto de acción' },
  { value: 'GALERIA', label: 'Galería de Imágenes', description: 'Múltiples imágenes en grilla' },
  { value: 'VIDEO', label: 'Video Embebido', description: 'Video de YouTube u otra plataforma' },
  { value: 'SEPARADOR', label: 'Separador', description: 'Línea divisoria entre secciones' },
];

export default function BlockFormModal({ isOpen, onClose, onSave, initialData }: BlockFormModalProps) {
  const isEditing = !!initialData;
  const [tipoBloque, setTipoBloque] = useState(initialData?.tipoBloque || '');
  const [saving, setSaving] = useState(false);

  // Config fields
  const [titulo, setTitulo] = useState(initialData?.configuracion?.titulo || '');
  const [subtitulo, setSubtitulo] = useState(initialData?.configuracion?.subtitulo || '');
  const [contenido, setContenido] = useState(initialData?.configuracion?.contenido || '');
  const [imagenUrl, setImagenUrl] = useState(initialData?.configuracion?.imagenUrl || '');
  const [botonTexto, setBotonTexto] = useState(initialData?.configuracion?.botonTexto || '');
  const [botonUrl, setBotonUrl] = useState(initialData?.configuracion?.botonUrl || '');
  const [videoUrl, setVideoUrl] = useState(initialData?.configuracion?.videoUrl || '');
  const [alineacion, setAlineacion] = useState(initialData?.configuracion?.alineacion || 'center');

  if (!isOpen) return null;

  const handleSave = async () => {
    if (!tipoBloque) return;
    setSaving(true);
    const configuracion: any = { titulo, subtitulo, contenido, imagenUrl, botonTexto, botonUrl, videoUrl, alineacion };
    await onSave(tipoBloque, configuracion);
    setSaving(false);
  };

  const inputClass = "w-full rounded-xl border border-neutral-700 bg-neutral-800 px-4 py-2.5 text-sm text-neutral-100 outline-none transition-all placeholder:text-neutral-500 focus:border-[var(--color-institucional)] focus:ring-2 focus:ring-[var(--color-institucional)]/20";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-neutral-900 border border-neutral-800 shadow-2xl">
        <div className="sticky top-0 z-10 bg-neutral-900 border-b border-neutral-800 p-6 flex items-center justify-between">
          <h2 className="text-xl font-bold text-neutral-100">
            {isEditing ? 'Editar Bloque' : 'Nuevo Bloque'}
          </h2>
          <button onClick={onClose} className="text-neutral-500 hover:text-neutral-300 transition-colors">
            <X size={24} />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Tipo de Bloque */}
          {!isEditing && (
            <div>
              <label className="mb-2 block text-sm font-medium text-neutral-300">Tipo de Bloque *</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {BLOCK_TYPES.map(bt => (
                  <button
                    key={bt.value}
                    type="button"
                    onClick={() => setTipoBloque(bt.value)}
                    className={`text-left p-3 rounded-xl border transition-all ${
                      tipoBloque === bt.value
                        ? 'border-[var(--color-institucional)] bg-[var(--color-institucional)]/10 text-neutral-100'
                        : 'border-neutral-700 bg-neutral-800 text-neutral-400 hover:border-neutral-600'
                    }`}
                  >
                    <p className="font-semibold text-sm">{bt.label}</p>
                    <p className="text-xs mt-0.5 opacity-70">{bt.description}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {isEditing && (
            <div className="px-3 py-2 rounded-lg bg-neutral-800 text-neutral-400 text-sm">
              Tipo: <span className="font-bold text-neutral-200">{tipoBloque}</span>
            </div>
          )}

          {/* Campos de configuración comunes */}
          {tipoBloque && (
            <>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-neutral-300">Título</label>
                <input value={titulo} onChange={e => setTitulo(e.target.value)} className={inputClass} placeholder="Título del bloque" />
              </div>

              {['HERO', 'TEXTO', 'CTA'].includes(tipoBloque) && (
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-neutral-300">Subtítulo</label>
                  <input value={subtitulo} onChange={e => setSubtitulo(e.target.value)} className={inputClass} placeholder="Subtítulo o tagline" />
                </div>
              )}

              {['TEXTO'].includes(tipoBloque) && (
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-neutral-300">Contenido</label>
                  <textarea value={contenido} onChange={e => setContenido(e.target.value)} rows={5} className={inputClass} placeholder="Texto del bloque..." />
                </div>
              )}

              {['HERO', 'IMAGEN', 'GALERIA'].includes(tipoBloque) && (
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-neutral-300">URL de Imagen</label>
                  <input value={imagenUrl} onChange={e => setImagenUrl(e.target.value)} className={inputClass} placeholder="https://res.cloudinary.com/..." />
                </div>
              )}

              {['HERO', 'CTA'].includes(tipoBloque) && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-neutral-300">Texto del Botón</label>
                    <input value={botonTexto} onChange={e => setBotonTexto(e.target.value)} className={inputClass} placeholder="Ver más" />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-neutral-300">URL del Botón</label>
                    <input value={botonUrl} onChange={e => setBotonUrl(e.target.value)} className={inputClass} placeholder="https://..." />
                  </div>
                </div>
              )}

              {['VIDEO'].includes(tipoBloque) && (
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-neutral-300">URL del Video (YouTube Embed)</label>
                  <input value={videoUrl} onChange={e => setVideoUrl(e.target.value)} className={inputClass} placeholder="https://www.youtube.com/embed/..." />
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-sm font-medium text-neutral-300">Alineación</label>
                <select value={alineacion} onChange={e => setAlineacion(e.target.value)} className={inputClass}>
                  <option value="left">Izquierda</option>
                  <option value="center">Centro</option>
                  <option value="right">Derecha</option>
                </select>
              </div>
            </>
          )}
        </div>

        <div className="sticky bottom-0 bg-neutral-900 border-t border-neutral-800 p-6 flex gap-3 justify-end">
          <button onClick={onClose} className="rounded-xl bg-neutral-800 px-6 py-2.5 text-sm font-semibold text-neutral-300 hover:bg-neutral-700 transition-colors">
            Cancelar
          </button>
          <button
            onClick={handleSave}
            disabled={saving || !tipoBloque}
            className="rounded-xl bg-[var(--color-institucional)] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[var(--color-institucional-light)] transition-colors disabled:opacity-50"
          >
            {saving ? 'Guardando...' : isEditing ? 'Guardar Cambios' : 'Añadir Bloque'}
          </button>
        </div>
      </div>
    </div>
  );
}
