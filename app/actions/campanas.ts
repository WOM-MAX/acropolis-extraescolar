'use server'

import { db } from "@/lib/db";
import { campanas, convocatorias, inscripciones } from "@/lib/db/schema";
import { revalidatePath } from "next/cache";
import { eq, count } from "drizzle-orm";

export async function createCampana(formData: FormData) {
  const nombre = formData.get('nombre') as string;
  const descripcion = formData.get('descripcion') as string;
  const imagen = formData.get('imagen') as string;
  const activa = formData.get('activa') === 'on';

  await db.insert(campanas).values({
    nombre,
    descripcion,
    imagen: imagen || null,
    activa
  });

  revalidatePath('/admin/campanas');
  revalidatePath('/');
}

export async function updateCampana(id: number, formData: FormData) {
  const nombre = formData.get('nombre') as string;
  const descripcion = formData.get('descripcion') as string;
  const imagen = formData.get('imagen') as string;
  const activa = formData.get('activa') === 'on';

  await db.update(campanas)
    .set({ nombre, descripcion, imagen: imagen || null, activa })
    .where(eq(campanas.id, id));

  revalidatePath('/admin/campanas');
  revalidatePath('/');
}

export async function deleteCampana(id: number) {
  // Check for associated convocatorias
  const [result] = await db.select({ count: count() })
    .from(convocatorias)
    .where(eq(convocatorias.campanaId, id));

  if (result.count > 0) {
    // Cascade: delete inscripciones of each convocatoria, then convocatorias, then campana
    const convs = await db.select({ id: convocatorias.id })
      .from(convocatorias)
      .where(eq(convocatorias.campanaId, id));
    
    for (const conv of convs) {
      await db.delete(inscripciones).where(eq(inscripciones.convocatoriaId, conv.id));
    }
    await db.delete(convocatorias).where(eq(convocatorias.campanaId, id));
  }

  await db.delete(campanas).where(eq(campanas.id, id));

  revalidatePath('/admin/campanas');
  revalidatePath('/admin/convocatorias');
  revalidatePath('/');
}

export async function toggleCampana(id: number, activa: boolean) {
  await db.update(campanas)
    .set({ activa })
    .where(eq(campanas.id, id));
    
  revalidatePath('/admin/campanas');
  revalidatePath('/');
}

export async function getCampanaDependencies(id: number) {
  const [result] = await db.select({ count: count() })
    .from(convocatorias)
    .where(eq(convocatorias.campanaId, id));
  return result.count;
}
