'use server'

import { db } from "@/lib/db";
import { catalogo, convocatorias, inscripciones } from "@/lib/db/schema";
import { revalidatePath } from "next/cache";
import { eq, count } from "drizzle-orm";

export async function createCatalogo(formData: FormData) {
  const nombre = formData.get('nombre') as string;
  const descripcion = formData.get('descripcion') as string;
  const descripcionCorta = formData.get('descripcionCorta') as string;
  const tipoActividad = formData.get('tipoActividad') as string || 'TALLER';
  const nivel = formData.get('nivel') as string || 'TODOS';
  const imagen = formData.get('imagen') as string;
  const profesorNombre = formData.get('profesorNombre') as string;
  const profesorResena = formData.get('profesorResena') as string;
  const requisitos = formData.get('requisitos') as string;
  const dirigidoA = formData.get('dirigidoA') as string;
  const materiales = formData.get('materiales') as string;

  await db.insert(catalogo).values({
    nombre,
    descripcion,
    descripcionCorta: descripcionCorta || null,
    tipoActividad,
    nivel,
    imagen: imagen || null,
    profesorNombre,
    profesorResena,
    requisitos,
    dirigidoA,
    materiales
  });

  revalidatePath('/admin/catalogo');
  revalidatePath('/');
}

export async function updateCatalogo(id: number, formData: FormData) {
  const nombre = formData.get('nombre') as string;
  const descripcion = formData.get('descripcion') as string;
  const descripcionCorta = formData.get('descripcionCorta') as string;
  const tipoActividad = formData.get('tipoActividad') as string || 'TALLER';
  const nivel = formData.get('nivel') as string || 'TODOS';
  const imagen = formData.get('imagen') as string;
  const profesorNombre = formData.get('profesorNombre') as string;
  const profesorResena = formData.get('profesorResena') as string;
  const requisitos = formData.get('requisitos') as string;
  const dirigidoA = formData.get('dirigidoA') as string;
  const materiales = formData.get('materiales') as string;

  await db.update(catalogo)
    .set({
      nombre,
      descripcion,
      descripcionCorta: descripcionCorta || null,
      tipoActividad,
      nivel,
      imagen: imagen || null,
      profesorNombre,
      profesorResena,
      requisitos,
      dirigidoA,
      materiales
    })
    .where(eq(catalogo.id, id));

  revalidatePath('/admin/catalogo');
  revalidatePath('/');
}

export async function deleteCatalogo(id: number) {
  // Check for associated convocatorias
  const [result] = await db.select({ count: count() })
    .from(convocatorias)
    .where(eq(convocatorias.catalogoId, id));

  if (result.count > 0) {
    // Cascade: delete inscripciones of each convocatoria, then convocatorias
    const convs = await db.select({ id: convocatorias.id })
      .from(convocatorias)
      .where(eq(convocatorias.catalogoId, id));

    for (const conv of convs) {
      await db.delete(inscripciones).where(eq(inscripciones.convocatoriaId, conv.id));
    }
    await db.delete(convocatorias).where(eq(convocatorias.catalogoId, id));
  }

  await db.delete(catalogo).where(eq(catalogo.id, id));

  revalidatePath('/admin/catalogo');
  revalidatePath('/admin/convocatorias');
  revalidatePath('/');
}

export async function getCatalogoDependencies(id: number) {
  const [result] = await db.select({ count: count() })
    .from(convocatorias)
    .where(eq(convocatorias.catalogoId, id));
  return result.count;
}
