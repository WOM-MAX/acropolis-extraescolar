"use client";

import { useState } from "react";
import { updateConfiguracion } from "@/app/actions/configuracion";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { CldUploadWidget } from "next-cloudinary";
import { ImagePlus, X, Save } from "lucide-react";

type ConfiguracionData = {
  direccion: string;
  email: string;
  telefono: string;
  facebookUrl: string | null;
  instagramUrl: string | null;
  footerImagen: string | null;
};

export function ConfiguracionForm({ initialData }: { initialData: ConfiguracionData }) {
  const [loading, setLoading] = useState(false);
  const [imagenUrl, setImagenUrl] = useState(initialData.footerImagen || "");

  async function handleSubmit(formData: FormData) {
    formData.set("footerImagen", imagenUrl);
    setLoading(true);
    await updateConfiguracion(formData);
    setLoading(false);
    alert("Configuración actualizada correctamente.");
  }

  return (
    <form action={handleSubmit} className="space-y-8 bg-neutral-900 border border-neutral-800 rounded-xl p-8 shadow-xl max-w-3xl">
      
      <div className="space-y-6">
        <h2 className="text-xl font-bold text-neutral-50 border-b border-neutral-800 pb-2">Información de Contacto</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-neutral-300 mb-2">Dirección Física</label>
            <Input name="direccion" required defaultValue={initialData.direccion} className="w-full" />
          </div>
          <div>
            <label className="block text-sm font-medium text-neutral-300 mb-2">Teléfono</label>
            <Input name="telefono" required defaultValue={initialData.telefono} className="w-full" />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-neutral-300 mb-2">Correo Electrónico</label>
            <Input name="email" type="email" required defaultValue={initialData.email} className="w-full" />
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <h2 className="text-xl font-bold text-neutral-50 border-b border-neutral-800 pb-2">Redes Sociales</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-neutral-300 mb-2">Facebook URL (Opcional)</label>
            <Input name="facebookUrl" placeholder="https://facebook.com/..." defaultValue={initialData.facebookUrl || ""} className="w-full" />
          </div>
          <div>
            <label className="block text-sm font-medium text-neutral-300 mb-2">Instagram URL (Opcional)</label>
            <Input name="instagramUrl" placeholder="https://instagram.com/..." defaultValue={initialData.instagramUrl || ""} className="w-full" />
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <h2 className="text-xl font-bold text-neutral-50 border-b border-neutral-800 pb-2">Diseño del Footer</h2>
        
        <div>
          <label className="block text-sm font-medium text-neutral-300 mb-2">Imagen de Fondo (Estilo Cartelera)</label>
          <p className="text-xs text-neutral-500 mb-4">Esta imagen se oscurecerá automáticamente en la web pública para asegurar la legibilidad del texto.</p>
          
          <div className="space-y-3">
            {imagenUrl && (
              <div className="relative rounded-xl overflow-hidden border border-neutral-800 bg-neutral-950">
                <img src={imagenUrl} alt="Preview Footer" className="w-full h-48 object-cover opacity-80" />
                <button
                  type="button"
                  onClick={() => setImagenUrl("")}
                  className="absolute top-3 right-3 bg-black/70 rounded-full p-2 text-white hover:bg-red-600 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
            <CldUploadWidget
              uploadPreset="ml_default"
              options={{
                maxFiles: 1,
                resourceType: "image",
                folder: "acropolis-extraescolar/configuracion",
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
                  className="w-full flex items-center justify-center gap-2 rounded-xl border-2 border-dashed border-neutral-700 hover:border-[#E6D444]/50 p-6 text-neutral-400 hover:text-[#E6D444] transition-colors"
                >
                  <ImagePlus className="w-6 h-6" />
                  {imagenUrl ? "Cambiar Imagen de Fondo" : "Subir Imagen de Fondo"}
                </button>
              )}
            </CldUploadWidget>
            <input type="hidden" name="footerImagen" value={imagenUrl} />
          </div>
        </div>
      </div>

      <div className="pt-6 flex justify-end">
        <Button type="submit" variant="primary" disabled={loading} className="gap-2">
          <Save className="w-4 h-4" />
          {loading ? "Guardando..." : "Guardar Configuración"}
        </Button>
      </div>
    </form>
  );
}
