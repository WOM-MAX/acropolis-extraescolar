"use client";

import { useState } from "react";
import { updateConfiguracion } from "@/app/actions/configuracion";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { CldUploadWidget } from "next-cloudinary";
import { ImagePlus, X, Save, Plus, Trash2 } from "lucide-react";

type ContactItem = { label: string; value: string };
type SocialItem = { red: string; url: string };

type ConfiguracionData = {
  direccion: string | null;
  emails: ContactItem[];
  telefonos: ContactItem[];
  redesSociales: SocialItem[];
  footerImagen: string | null;
  mapaEmbedUrl: string | null;
};

export function ConfiguracionForm({ initialData }: { initialData: ConfiguracionData }) {
  const [loading, setLoading] = useState(false);
  const [imagenUrl, setImagenUrl] = useState(initialData.footerImagen || "");
  const [emails, setEmails] = useState<ContactItem[]>(
    (initialData.emails as ContactItem[]) || [{ label: "Contacto", value: "" }]
  );
  const [telefonos, setTelefonos] = useState<ContactItem[]>(
    (initialData.telefonos as ContactItem[]) || [{ label: "Principal", value: "" }]
  );
  const [redesSociales, setRedesSociales] = useState<SocialItem[]>(
    (initialData.redesSociales as SocialItem[]) || []
  );

  async function handleSubmit(formData: FormData) {
    formData.set("footerImagen", imagenUrl);
    formData.set("emails", JSON.stringify(emails));
    formData.set("telefonos", JSON.stringify(telefonos));
    formData.set("redesSociales", JSON.stringify(redesSociales));
    setLoading(true);
    
    try {
      const result = await updateConfiguracion(formData);
      if (result && result.success) {
        alert("Configuración actualizada correctamente.");
      } else {
        alert("Error: " + (result?.error || "No se pudo actualizar la configuración"));
      }
    } catch (error) {
      alert("Error inesperado al guardar la configuración.");
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  const inputClass = "w-full rounded-xl border border-neutral-700 bg-neutral-800 px-4 py-2.5 text-sm text-neutral-100 outline-none transition-all placeholder:text-neutral-500 focus:border-[var(--color-institucional)] focus:ring-2 focus:ring-[var(--color-institucional)]/20";

  return (
    <form action={handleSubmit} className="space-y-8 bg-neutral-900 border border-neutral-800 rounded-xl p-8 shadow-xl max-w-3xl">
      
      <div className="space-y-6">
        <h2 className="text-xl font-bold text-neutral-50 border-b border-neutral-800 pb-2">Información de Contacto</h2>
        
        <div>
          <label className="block text-sm font-medium text-neutral-300 mb-2">Dirección Física</label>
          <Input name="direccion" defaultValue={initialData.direccion || ""} className="w-full" />
        </div>

        {/* Teléfonos dinámicos */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-medium text-neutral-300">Teléfonos</label>
            <button type="button" onClick={() => setTelefonos([...telefonos, { label: "", value: "" }])} className="text-xs text-[#E6D444] hover:underline flex items-center gap-1">
              <Plus size={14} /> Agregar Teléfono
            </button>
          </div>
          <div className="space-y-4">
            {telefonos.map((t, i) => (
              <div key={i} className="flex flex-col sm:flex-row gap-3 items-start sm:items-center bg-neutral-950 p-4 rounded-xl border border-neutral-800">
                <div className="w-full sm:w-1/3">
                  <label className="text-xs text-neutral-500 mb-1 block">Etiqueta (Ej. Principal, WhatsApp)</label>
                  <input placeholder="Etiqueta" value={t.label} onChange={e => { const n = [...telefonos]; n[i].label = e.target.value; setTelefonos(n); }} className={inputClass} />
                </div>
                <div className="flex-1 w-full">
                  <label className="text-xs text-neutral-500 mb-1 block">Número</label>
                  <div className="flex gap-2 items-center">
                    <input placeholder="+56 9 ..." value={t.value} onChange={e => { const n = [...telefonos]; n[i].value = e.target.value; setTelefonos(n); }} className={inputClass} />
                    <button type="button" onClick={() => setTelefonos(telefonos.filter((_, j) => j !== i))} className="text-red-400 hover:text-red-300 p-2 bg-red-400/10 rounded-lg hover:bg-red-400/20 transition-colors" title="Eliminar">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
            {telefonos.length === 0 && <p className="text-sm text-neutral-500 italic p-4 border border-dashed border-neutral-800 rounded-xl">No hay teléfonos configurados.</p>}
          </div>
        </div>

        {/* Emails dinámicos */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-medium text-neutral-300">Correos Electrónicos</label>
            <button type="button" onClick={() => setEmails([...emails, { label: "", value: "" }])} className="text-xs text-[#E6D444] hover:underline flex items-center gap-1">
              <Plus size={14} /> Agregar Correo
            </button>
          </div>
          <div className="space-y-4">
            {emails.map((e, i) => (
              <div key={i} className="flex flex-col sm:flex-row gap-3 items-start sm:items-center bg-neutral-950 p-4 rounded-xl border border-neutral-800">
                <div className="w-full sm:w-1/3">
                  <label className="text-xs text-neutral-500 mb-1 block">Etiqueta (Ej. Contacto, Soporte)</label>
                  <input placeholder="Etiqueta" value={e.label} onChange={ev => { const n = [...emails]; n[i].label = ev.target.value; setEmails(n); }} className={inputClass} />
                </div>
                <div className="flex-1 w-full">
                  <label className="text-xs text-neutral-500 mb-1 block">Dirección de correo</label>
                  <div className="flex gap-2 items-center">
                    <input placeholder="correo@acropolis.cl" value={e.value} onChange={ev => { const n = [...emails]; n[i].value = ev.target.value; setEmails(n); }} className={inputClass} />
                    <button type="button" onClick={() => setEmails(emails.filter((_, j) => j !== i))} className="text-red-400 hover:text-red-300 p-2 bg-red-400/10 rounded-lg hover:bg-red-400/20 transition-colors" title="Eliminar">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
            {emails.length === 0 && <p className="text-sm text-neutral-500 italic p-4 border border-dashed border-neutral-800 rounded-xl">No hay correos configurados.</p>}
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <h2 className="text-xl font-bold text-neutral-50 border-b border-neutral-800 pb-2">Redes Sociales</h2>
        
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-medium text-neutral-300">Redes</label>
            <button type="button" onClick={() => setRedesSociales([...redesSociales, { red: "facebook", url: "" }])} className="text-xs text-[#E6D444] hover:underline flex items-center gap-1">
              <Plus size={14} /> Agregar Red
            </button>
          </div>
          <div className="space-y-4">
            {redesSociales.map((r, i) => (
              <div key={i} className="flex flex-col sm:flex-row gap-3 items-start sm:items-center bg-neutral-950 p-4 rounded-xl border border-neutral-800">
                <div className="w-full sm:w-1/3">
                  <label className="text-xs text-neutral-500 mb-1 block">Red Social</label>
                  <select value={r.red} onChange={ev => { const n = [...redesSociales]; n[i].red = ev.target.value; setRedesSociales(n); }} className={inputClass}>
                    <option value="facebook">Facebook</option>
                    <option value="instagram">Instagram</option>
                    <option value="youtube">YouTube</option>
                    <option value="tiktok">TikTok</option>
                    <option value="twitter">Twitter / X</option>
                  </select>
                </div>
                <div className="flex-1 w-full">
                  <label className="text-xs text-neutral-500 mb-1 block">URL (Enlace al perfil)</label>
                  <div className="flex gap-2 items-center">
                    <input placeholder="https://instagram.com/colegio" value={r.url} onChange={ev => { const n = [...redesSociales]; n[i].url = ev.target.value; setRedesSociales(n); }} className={inputClass} />
                    <button type="button" onClick={() => setRedesSociales(redesSociales.filter((_, j) => j !== i))} className="text-red-400 hover:text-red-300 p-2 bg-red-400/10 rounded-lg hover:bg-red-400/20 transition-colors" title="Eliminar">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
            {redesSociales.length === 0 && <p className="text-sm text-neutral-500 italic p-4 border border-dashed border-neutral-800 rounded-xl">No hay redes sociales configuradas. Haz clic en "Agregar Red" para empezar.</p>}
          </div>
        </div>
      </div>

      <div className="space-y-6">
        <h2 className="text-xl font-bold text-neutral-50 border-b border-neutral-800 pb-2">Diseño del Footer</h2>
        
        <div>
          <label className="block text-sm font-medium text-neutral-300 mb-2">Mapa Embed URL (Opcional)</label>
          <Input name="mapaEmbedUrl" placeholder="https://www.google.com/maps/embed?..." defaultValue={initialData.mapaEmbedUrl || ""} className="w-full" />
        </div>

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
              uploadPreset={process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || "acropolis_preset"}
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
