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

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-neutral-50 mb-2">Ajustes del Sitio</h1>
        <p className="text-neutral-400">Gestiona la información de contacto y apariencia pública del pie de página.</p>
      </div>

      <ConfiguracionForm initialData={config} />
    </div>
  );
}
