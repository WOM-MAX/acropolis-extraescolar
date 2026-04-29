'use server'

import { db } from "@/lib/db";
import { convocatorias, inscripciones } from "@/lib/db/schema";
import { revalidatePath } from "next/cache";
import { eq, count } from "drizzle-orm";

export async function createConvocatoria(formData: FormData) {
  const campanaId = parseInt(formData.get('campanaId') as string);
  const catalogoId = parseInt(formData.get('catalogoId') as string);
  const cuposTotales = parseInt(formData.get('cuposTotales') as string);
  const destacado = formData.get('destacado') === 'on';
  
  const fechaInicio = new Date(formData.get('fechaInicio') as string);
  const fechaFin = new Date(formData.get('fechaFin') as string);

  await db.insert(convocatorias).values({
    campanaId,
    catalogoId,
    fechaInicio,
    fechaFin,
    cuposTotales,
    cuposDisponibles: cuposTotales,
    destacado,
    estado: 'ABIERTA',
  });

  revalidatePath('/admin/convocatorias');
  revalidatePath('/');
}

export async function updateConvocatoria(id: number, formData: FormData) {
  const campanaId = parseInt(formData.get('campanaId') as string);
  const catalogoId = parseInt(formData.get('catalogoId') as string);
  const cuposTotales = parseInt(formData.get('cuposTotales') as string);
  const destacado = formData.get('destacado') === 'on';
  const fechaInicio = new Date(formData.get('fechaInicio') as string);
  const fechaFin = new Date(formData.get('fechaFin') as string);

  // Recalculate available spots based on current inscriptions
  const [inscrCount] = await db.select({ count: count() })
    .from(inscripciones)
    .where(eq(inscripciones.convocatoriaId, id));

  const cuposDisponibles = Math.max(0, cuposTotales - inscrCount.count);

  await db.update(convocatorias)
    .set({
      campanaId,
      catalogoId,
      cuposTotales,
      cuposDisponibles,
      destacado,
      fechaInicio,
      fechaFin,
    })
    .where(eq(convocatorias.id, id));

  revalidatePath('/admin/convocatorias');
  revalidatePath('/');
}

export async function deleteConvocatoria(id: number) {
  // Check for inscriptions
  const [result] = await db.select({ count: count() })
    .from(inscripciones)
    .where(eq(inscripciones.convocatoriaId, id));

  if (result.count > 0) {
    // Cascade: delete all inscriptions first
    await db.delete(inscripciones).where(eq(inscripciones.convocatoriaId, id));
  }

  await db.delete(convocatorias).where(eq(convocatorias.id, id));

  revalidatePath('/admin/convocatorias');
  revalidatePath('/');
}

export async function toggleEstadoConvocatoria(id: number, estadoActual: string) {
  const nuevoEstado = estadoActual === 'ABIERTA' ? 'CERRADA' : 'ABIERTA';
  await db.update(convocatorias)
    .set({ estado: nuevoEstado as any })
    .where(eq(convocatorias.id, id));
    
  revalidatePath('/admin/convocatorias');
  revalidatePath('/');
}

export async function toggleDestacado(id: number, current: boolean) {
  await db.update(convocatorias)
    .set({ destacado: !current })
    .where(eq(convocatorias.id, id));
    
  revalidatePath('/admin/convocatorias');
  revalidatePath('/');
}

export async function getConvocatoriaDependencies(id: number) {
  const [result] = await db.select({ count: count() })
    .from(inscripciones)
    .where(eq(inscripciones.convocatoriaId, id));
  return result.count;
}
