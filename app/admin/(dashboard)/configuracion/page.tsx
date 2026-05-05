import { getConfiguracion } from "@/app/actions/configuracion";
import { ConfiguracionForm } from "@/components/admin/configuracion/ConfiguracionForm";

export const dynamic = 'force-dynamic';

export default async function ConfiguracionPage() {
  const config = await getConfiguracion();

  if (!config) {
    return (
      <div className="p-8 text-neutral-400">
        Error al cargar la configuración. Asegúrate de que la base de datos esté accesible.
      </div>
    );
  }

  const formData = {
    direccion: config.direccion,
    emails: (config.emails as any[]) || [],
    telefonos: (config.telefonos as any[]) || [],
    redesSociales: (config.redesSociales as any[]) || [],
    footerImagen: config.footerImagen,
    mapaEmbedUrl: config.mapaEmbedUrl,
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-neutral-50 mb-2">Ajustes del Sitio</h1>
        <p className="text-neutral-400">Gestiona la información de contacto, redes sociales y apariencia pública del pie de página.</p>
      </div>

      <ConfiguracionForm initialData={formData} />
    </div>
  );
}
