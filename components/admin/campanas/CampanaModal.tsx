'use client'

import { useState } from 'react';
import { createCampana, updateCampana } from '@/app/actions/campanas';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Plus, Pencil, X, ImagePlus } from 'lucide-react';
import { CldUploadWidget } from 'next-cloudinary';

type CampanaData = {
  id: number;
  nombre: string;
  descripcion: string | null;
  imagen: string | null;
  activa: boolean;
};

export function CampanaModal({ campana }: { campana?: CampanaData }) {
  const isEdit = !!campana;
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [imagenUrl, setImagenUrl] = useState(campana?.imagen || '');

  async function handleSubmit(formData: FormData) {
    formData.set('imagen', imagenUrl);
    setLoading(true);
    if (isEdit) {
      await updateCampana(campana!.id, formData);
    } else {
      await createCampana(formData);
    }
    setLoading(false);
    setIsOpen(false);
    if (!isEdit) setImagenUrl('');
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
          <Plus className="w-4 h-4" /> Nueva Campaña
        </Button>
      )}

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">
            <div className="flex justify-between items-center p-6 border-b border-neutral-800">
              <h2 className="text-xl font-bold text-neutral-50">
                {isEdit ? 'Editar Campaña' : 'Nueva Campaña'}
              </h2>
              <button onClick={() => setIsOpen(false)} className="text-neutral-400 hover:text-white transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form action={handleSubmit} className="p-6 space-y-6">
              <div>
                <label className="block text-sm font-medium text-neutral-300 mb-2">Nombre de la Campaña</label>
                <Input name="nombre" required placeholder="Ej: Primer Semestre 2026" defaultValue={campana?.nombre || ''} className="w-full" />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-neutral-300 mb-2">Descripción (Opcional)</label>
                <textarea 
                  name="descripcion" 
                  className="w-full rounded-xl bg-neutral-950 border border-neutral-800 p-3 text-neutral-100 placeholder:text-neutral-500 focus:outline-none focus:ring-2 focus:ring-[#E6D444]/50"
                  rows={3}
                  placeholder="Descripción de la temporada..."
                  defaultValue={campana?.descripcion || ''}
                />
              </div>

              {/* Cloudinary Image Upload */}
              <div>
                <label className="block text-sm font-medium text-neutral-300 mb-2">Imagen de la Campaña</label>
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
                    uploadPreset={process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || "acropolis_preset"}
                    options={{
                      maxFiles: 1,
                      resourceType: 'image',
                      folder: 'acropolis-extraescolar/campanas',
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

              <div className="flex items-center gap-3">
                <input type="checkbox" id="activa" name="activa" defaultChecked={campana?.activa ?? true} className="w-4 h-4 rounded bg-neutral-950 border-neutral-800 text-[#E6D444] focus:ring-[#E6D444]" />
                <label htmlFor="activa" className="text-sm font-medium text-neutral-300">Campaña Activa</label>
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>Cancelar</Button>
                <Button type="submit" variant="primary" disabled={loading}>
                  {loading ? 'Guardando...' : isEdit ? 'Guardar Cambios' : 'Crear Campaña'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
