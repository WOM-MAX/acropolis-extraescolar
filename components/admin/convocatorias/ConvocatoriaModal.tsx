'use client'

import { useState } from 'react';
import { createConvocatoria, updateConvocatoria } from '@/app/actions/convocatorias';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Plus, Pencil, X, Star } from 'lucide-react';

type Opcion = { id: number; nombre: string };

type ConvocatoriaData = {
  id: number;
  campanaId: number;
  catalogoId: number;
  cuposTotales: number;
  destacado: boolean;
  fechaInicio: string;
  fechaFin: string;
};

export function ConvocatoriaModal({ campanas, catalogos, convocatoria }: { campanas: Opcion[], catalogos: Opcion[], convocatoria?: ConvocatoriaData }) {
  const isEdit = !!convocatoria;
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    if (isEdit) {
      await updateConvocatoria(convocatoria!.id, formData);
    } else {
      await createConvocatoria(formData);
    }
    setLoading(false);
    setIsOpen(false);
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
          <Plus className="w-4 h-4" /> Nueva Convocatoria
        </Button>
      )}

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl">
            <div className="flex justify-between items-center p-6 border-b border-neutral-800">
              <h2 className="text-xl font-bold text-neutral-50">
                {isEdit ? 'Editar Convocatoria' : 'Crear Convocatoria (Evento)'}
              </h2>
              <button onClick={() => setIsOpen(false)} className="text-neutral-400 hover:text-white transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form action={handleSubmit} className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-neutral-300 mb-2">Campaña (Semestre)</label>
                  <select name="campanaId" required defaultValue={convocatoria?.campanaId || ''} className="w-full rounded-xl bg-neutral-950 border border-neutral-800 p-3 text-neutral-100 focus:outline-none focus:ring-2 focus:ring-[#E6D444]/50">
                    <option value="">Selecciona una campaña...</option>
                    {campanas.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-neutral-300 mb-2">Taller del Catálogo</label>
                  <select name="catalogoId" required defaultValue={convocatoria?.catalogoId || ''} className="w-full rounded-xl bg-neutral-950 border border-neutral-800 p-3 text-neutral-100 focus:outline-none focus:ring-2 focus:ring-[#E6D444]/50">
                    <option value="">Selecciona el taller base...</option>
                    {catalogos.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-neutral-300 mb-2">Cupos Totales</label>
                  <Input type="number" name="cuposTotales" min="1" required placeholder="Ej: 20" defaultValue={convocatoria?.cuposTotales || ''} className="w-full" />
                </div>

                <div className="flex items-end pb-1">
                  <label className="flex items-center gap-3 cursor-pointer group">
                    <input
                      type="checkbox"
                      name="destacado"
                      defaultChecked={convocatoria?.destacado ?? false}
                      className="w-4 h-4 rounded bg-neutral-950 border-neutral-800 text-[#E6D444] focus:ring-[#E6D444]"
                    />
                    <span className="flex items-center gap-1.5 text-sm font-medium text-neutral-300 group-hover:text-[#E6D444] transition-colors">
                      <Star className="w-4 h-4" />
                      Destacar en Slider
                    </span>
                  </label>
                </div>

                <div className="md:col-span-2 grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-neutral-300 mb-2">Inicio (Día y Hora)</label>
                    <Input type="datetime-local" name="fechaInicio" required defaultValue={convocatoria?.fechaInicio || ''} className="w-full" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-neutral-300 mb-2">Fin (Día y Hora)</label>
                    <Input type="datetime-local" name="fechaFin" required defaultValue={convocatoria?.fechaFin || ''} className="w-full" />
                  </div>
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-neutral-800">
                <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>Cancelar</Button>
                <Button type="submit" variant="primary" disabled={loading}>
                  {loading ? 'Guardando...' : isEdit ? 'Guardar Cambios' : 'Crear Evento'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
