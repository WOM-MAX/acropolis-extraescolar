"use server"

import { db } from "@/lib/db";
import { inscripciones, convocatorias } from "@/lib/db/schema";
import { eq, and } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export async function cambiarEstadoInscripcion(inscripcionId: string, nuevoEstado: string, convocatoriaId: number) {
  try {
    const inscripcion = await db
      .select()
      .from(inscripciones)
      .where(eq(inscripciones.id, inscripcionId))
      .limit(1);

    if (inscripcion.length === 0) {
      return { success: false, error: "Inscripción no encontrada" };
    }

    const estadoAnterior = inscripcion[0].estado;

    // Actualizar el estado
    await db
      .update(inscripciones)
      .set({ estado: nuevoEstado })
      .where(eq(inscripciones.id, inscripcionId));

    // Si la inscripción cambia de CONFIRMADA a CANCELADA, liberamos un cupo
    if (estadoAnterior === 'CONFIRMADA' && nuevoEstado === 'CANCELADA') {
      const conv = await db
        .select({ cuposDisponibles: convocatorias.cuposDisponibles })
        .from(convocatorias)
        .where(eq(convocatorias.id, convocatoriaId))
        .limit(1);

      if (conv.length > 0) {
        await db
          .update(convocatorias)
          .set({ cuposDisponibles: conv[0].cuposDisponibles + 1 })
          .where(eq(convocatorias.id, convocatoriaId));
      }
    }

    // Si cambia de CANCELADA a CONFIRMADA, tomamos un cupo (asumiendo que hay)
    if (estadoAnterior === 'CANCELADA' && nuevoEstado === 'CONFIRMADA') {
      const conv = await db
        .select({ cuposDisponibles: convocatorias.cuposDisponibles })
        .from(convocatorias)
        .where(eq(convocatorias.id, convocatoriaId))
        .limit(1);

      if (conv.length > 0 && conv[0].cuposDisponibles > 0) {
        await db
          .update(convocatorias)
          .set({ cuposDisponibles: conv[0].cuposDisponibles - 1 })
          .where(eq(convocatorias.id, convocatoriaId));
      } else if (conv.length > 0 && conv[0].cuposDisponibles <= 0) {
         // No se puede confirmar, revertir y retornar error
         await db
           .update(inscripciones)
           .set({ estado: estadoAnterior })
           .where(eq(inscripciones.id, inscripcionId));
           
         return { success: false, error: "No hay cupos disponibles" };
      }
    }

    revalidatePath(`/admin/nominas/${convocatoriaId}`);
    return { success: true };
  } catch (error) {
    console.error("Error al cambiar estado:", error);
    return { success: false, error: "Ocurrió un error inesperado" };
  }
}
