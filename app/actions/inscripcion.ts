'use server';

import { db } from '@/lib/db';
import { inscripciones, convocatorias } from '@/lib/db/schema';
import { eq, sql } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

export async function registrarInscripcion(formData: FormData) {
  const apoderadoEmail = formData.get('apoderadoEmail') as string;
  const alumnoNombre = formData.get('alumnoNombre') as string;
  const alumnoRut = formData.get('alumnoRut') as string;
  const apoderadoNombre = formData.get('apoderadoNombre') as string;
  const convocatoriaId = parseInt(formData.get('convocatoriaId') as string, 10);

  // 1. Validación de Dominio (Seguridad obligatoria)
  if (!apoderadoEmail || !apoderadoEmail.endsWith('@colegioacropolis.cl')) {
    return {
      success: false,
      message: 'Error: El correo debe pertenecer al dominio institucional (@colegioacropolis.cl).',
    };
  }

  try {
    // 2. Transacción para asegurar la consistencia de cupos
    return await db.transaction(async (tx) => {
      const [convocatoria] = await tx
        .select()
        .from(convocatorias)
        .where(eq(convocatorias.id, convocatoriaId));

      if (!convocatoria) {
        return { success: false, message: 'Convocatoria no encontrada.' };
      }

      let estadoInscripcion = 'CONFIRMADA';

      if (convocatoria.cuposDisponibles <= 0) {
        estadoInscripcion = 'LISTA_ESPERA';
      } else {
        // Reducir un cupo disponible de manera atómica
        await tx
          .update(convocatorias)
          .set({
            cuposDisponibles: sql`${convocatorias.cuposDisponibles} - 1`,
          })
          .where(eq(convocatorias.id, convocatoriaId));
      }

      // Insertar la inscripción
      await tx.insert(inscripciones).values({
        convocatoriaId,
        alumnoNombre,
        alumnoRut,
        apoderadoNombre,
        apoderadoEmail,
        estado: estadoInscripcion,
      });

      // 3. Purgar caché para reflejar los nuevos cupos disponibles en el frontend
      revalidatePath('/');
      
      return {
        success: true,
        message: estadoInscripcion === 'CONFIRMADA' 
          ? 'Inscripción confirmada exitosamente.' 
          : 'Cupos llenos. Añadido a la lista de espera.',
        estado: estadoInscripcion,
      };
    });
  } catch (error) {
    console.error('Error al registrar inscripción:', error);
    return {
      success: false,
      message: 'Error interno del servidor al procesar la inscripción.',
    };
  }
}
