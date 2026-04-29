'use client'

import { useState } from 'react';
import { createCatalogo, updateCatalogo } from '@/app/actions/catalogo';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Plus, Pencil, X, ImagePlus } from 'lucide-react';
import { CldUploadWidget } from 'next-cloudinary';

const TIPOS_ACTIVIDAD = [
  { value: 'TALLER', label: '🔧 Taller' },
  { value: 'CURSO', label: '📖 Curso' },
  { value: 'CONVERSATORIO', label: '🎤 Conversatorio' },
  { value: 'RECITAL', label: '🎵 Recital' },
  { value: 'CAMPEONATO', label: '🏆 Campeonato' },
  { value: 'OTRO', label: '📌 Otro' },
];

const NIVELES = [
  { value: 'TODOS', label: 'Todos los niveles' },
  { value: 'BASICO', label: 'Básico' },
  { value: 'INTERMEDIO', label: 'Intermedio' },
  { value: 'AVANZADO', label: 'Avanzado' },
];

type CatalogoData = {
  id: number;
  nombre: string;
  descripcion: string | null;
  descripcionCorta: string | null;
  tipoActividad: string;
  nivel: string;
  imagen: string | null;
  profesorNombre: string;
  profesorResena: string | null;
  requisitos: string | null;
  dirigidoA: string | null;
  materiales: string | null;
};

export function CatalogoModal({ taller }: { taller?: CatalogoData }) {
  const isEdit = !!taller;
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [imagenUrl, setImagenUrl] = useState(taller?.imagen || '');
  const [descCortaLen, setDescCortaLen] = useState(taller?.descripcionCorta?.length || 0);
  const [profResenaLen, setProfResenaLen] = useState(taller?.profesorResena?.length || 0);

  const initialTipoBase = taller?.tipoActividad 
    ? (TIPOS_ACTIVIDAD.some(t => t.value === taller.tipoActividad) ? taller.tipoActividad : 'OTRO') 
    : 'TALLER';
  const [tipoBase, setTipoBase] = useState(initialTipoBase);
  const [tipoCustom, setTipoCustom] = useState(initialTipoBase === 'OTRO' ? (taller?.tipoActividad || '') : '');

  async function handleSubmit(formData: FormData) {
    formData.set('imagen', imagenUrl);
    setLoading(true);
    if (isEdit) {
      await updateCatalogo(taller!.id, formData);
    } else {
      await createCatalogo(formData);
    }
    setLoading(false);
    setIsOpen(false);
    if (!isEdit) {
      setImagenUrl('');
      setDescCortaLen(0);
      setProfResenaLen(0);
    }
  }

  return (
    <>
      {isEdit ? (
        <button
          onClick={() => setIsOpen(true)}
          className="text-neutral-500 hover:text-[#E6D444] transition-colors p-1"
          title="Editar"
        >
          <Pencil className="w-4 h-4" />
        </button>
      ) : (
        <Button onClick={() => setIsOpen(true)} variant="primary" className="gap-2">
          <Plus className="w-4 h-4" /> Nuevo Taller Base
        </Button>
      )}

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl max-h-[90vh] flex flex-col">
            <div className="flex justify-between items-center p-6 border-b border-neutral-800 shrink-0">
              <h2 className="text-xl font-bold text-neutral-50">
                {isEdit ? 'Editar Taller' : 'Registrar Taller en Catálogo'}
              </h2>
              <button onClick={() => setIsOpen(false)} className="text-neutral-400 hover:text-white transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form action={handleSubmit} className="p-6 space-y-5 overflow-y-auto flex-1">
              {/* Imagen del taller */}
              <div>
                <label className="block text-sm font-medium text-neutral-300 mb-2">Imagen del Taller</label>
                <div className="space-y-3">
                  {imagenUrl && (
                    <div className="relative rounded-xl overflow-hidden border border-neutral-800">
                      <img src={imagenUrl} alt="Preview" className="w-full h-32 object-cover" />
                      <button
                        type="button"
                        onClick={() => setImagenUrl('')}
                        className="absolute top-2 right-2 bg-black/70 rounded-full p-1 text-white hover:bg-red-600 transition-colors"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                  <CldUploadWidget
                    uploadPreset="ml_default"
                    options={{
                      maxFiles: 1,
                      resourceType: 'image',
                      folder: 'acropolis-extraescolar/catalogo',
                    }}
                    onSuccess={(result: any) => {
                      if (result?.info?.secure_url) {
                        setImagenUrl(result.info.secure_url);
                      }
                    }}
                  >
                    {({ open }: { open: () => void }) => (
                      <button
                        type="button"
                        onClick={() => open()}
                        className="w-full flex items-center justify-center gap-2 rounded-xl border-2 border-dashed border-neutral-700 hover:border-[#E6D444]/50 p-4 text-neutral-400 hover:text-[#E6D444] transition-colors"
                      >
                        <ImagePlus className="w-5 h-5" />
                        {imagenUrl ? 'Cambiar Imagen' : 'Subir Imagen'}
                      </button>
                    )}
                  </CldUploadWidget>
                  <input type="hidden" name="imagen" value={imagenUrl} />
                </div>
              </div>

              {/* Nombre */}
              <div>
                <label className="block text-sm font-medium text-neutral-300 mb-2">Nombre del Taller</label>
                <Input name="nombre" required placeholder="Ej: Robótica" defaultValue={taller?.nombre || ''} className="w-full" />
              </div>

              {/* Tipo + Nivel (lado a lado) */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-300 mb-2">Tipo de Actividad</label>
                  <div className="flex flex-col gap-2">
                    <select
                      value={tipoBase}
                      onChange={(e) => setTipoBase(e.target.value)}
                      className="w-full rounded-xl bg-neutral-950 border border-neutral-800 p-3 text-neutral-100 focus:outline-none focus:ring-2 focus:ring-[#E6D444]/50"
                    >
                      {TIPOS_ACTIVIDAD.map(t => (
                        <option key={t.value} value={t.value}>{t.label}</option>
                      ))}
                    </select>
                    {tipoBase === 'OTRO' && (
                      <Input
                        placeholder="Especifique (ej: Festival de Cine)"
                        value={tipoCustom}
                        onChange={(e) => setTipoCustom(e.target.value)}
                        className="w-full"
                        required
                      />
                    )}
                    <input type="hidden" name="tipoActividad" value={tipoBase === 'OTRO' ? tipoCustom : tipoBase} />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-300 mb-2">Nivel</label>
                  <select
                    name="nivel"
                    required
                    defaultValue={taller?.nivel || 'TODOS'}
                    className="w-full rounded-xl bg-neutral-950 border border-neutral-800 p-3 text-neutral-100 focus:outline-none focus:ring-2 focus:ring-[#E6D444]/50"
                  >
                    {NIVELES.map(n => (
                      <option key={n.value} value={n.value}>{n.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Descripción corta (para card pública) */}
              <div>
                <label className="block text-sm font-medium text-neutral-300 mb-2">
                  Descripción Corta <span className="text-neutral-500 font-normal">(para la tarjeta pública)</span>
                </label>
                <input
                  name="descripcionCorta"
                  maxLength={120}
                  placeholder="Ej: Aprende a programar robots con Arduino y sensores IoT"
                  defaultValue={taller?.descripcionCorta || ''}
                  onChange={(e) => setDescCortaLen(e.target.value.length)}
                  className="w-full rounded-xl bg-neutral-950 border border-neutral-800 p-3 text-neutral-100 placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-[#E6D444]/50"
                />
                <p className={`text-xs mt-1 ${descCortaLen > 100 ? 'text-amber-400' : 'text-neutral-500'}`}>
                  {descCortaLen}/120 caracteres
                </p>
              </div>

              {/* Descripción completa (admin) */}
              <div>
                <label className="block text-sm font-medium text-neutral-300 mb-2">Descripción General (Opcional)</label>
                <textarea 
                  name="descripcion" 
                  className="w-full rounded-xl bg-neutral-950 border border-neutral-800 p-3 text-neutral-100 placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-[#E6D444]/50"
                  rows={2}
                  placeholder="Descripción detallada del taller..."
                  defaultValue={taller?.descripcion || ''}
                />
              </div>

              {/* Profesor */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-300 mb-2">Nombre del Profesor</label>
                  <Input name="profesorNombre" placeholder="Ej: Juan Pérez" defaultValue={taller?.profesorNombre || ''} className="w-full" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-300 mb-2">Reseña del Profesor</label>
                  <textarea 
                    name="profesorResena" 
                    maxLength={120}
                    onChange={(e) => setProfResenaLen(e.target.value.length)}
                    className="w-full rounded-xl bg-neutral-950 border border-neutral-800 p-3 text-neutral-100 placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-[#E6D444]/50"
                    rows={2}
                    placeholder="Especialista en..."
                    defaultValue={taller?.profesorResena || ''}
                  />
                  <p className={`text-xs mt-1 ${profResenaLen > 100 ? 'text-amber-400' : 'text-neutral-500'}`}>
                    {profResenaLen}/120 caracteres
                  </p>
                </div>
              </div>

              {/* Nuevos Campos Estructurados */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-300 mb-2">Dirigido a</label>
                  <Input name="dirigidoA" placeholder="Ej: 7° a 4° Medio" defaultValue={taller?.dirigidoA || ''} className="w-full" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-300 mb-2">Requisitos Previos</label>
                  <Input name="requisitos" placeholder="Ej: Conocimientos básicos" defaultValue={taller?.requisitos || ''} className="w-full" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-300 mb-2">Materiales</label>
                  <Input name="materiales" placeholder="Ej: Cuaderno y estuche" defaultValue={taller?.materiales || ''} className="w-full" />
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-neutral-800">
                <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>Cancelar</Button>
                <Button type="submit" variant="primary" disabled={loading}>
                  {loading ? 'Guardando...' : isEdit ? 'Guardar Cambios' : 'Guardar Catálogo'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
