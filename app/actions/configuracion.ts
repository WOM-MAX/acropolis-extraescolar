"use server";

import { db } from "@/lib/db";
import { configuracion } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export async function getConfiguracion() {
  try {
    const records = await db.select().from(configuracion).limit(1);
    let conf = records.length > 0 ? records[0] : null;
    
    // Si no existe, creamos una por defecto con ID 1
    if (!conf) {
      const [newConf] = await db.insert(configuracion).values({
        direccion: "Av. Principal 1234, Ciudad",
        email: "extraescolar@acropolis.cl",
        telefono: "+56 9 1234 5678",
      }).returning();
      conf = newConf;
    }
    
    return conf;
  } catch (error) {
    console.error("Error al obtener configuración:", error);
    return null;
  }
}

export async function updateConfiguracion(formData: FormData) {
  try {
    const direccion = formData.get("direccion") as string;
    const email = formData.get("email") as string;
    const telefono = formData.get("telefono") as string;
    const facebookUrl = formData.get("facebookUrl") as string;
    const instagramUrl = formData.get("instagramUrl") as string;
    const footerImagen = formData.get("footerImagen") as string;

    // Verificar si existe la config
    const records = await db.select().from(configuracion).limit(1);
    const existing = records.length > 0 ? records[0] : null;
    
    if (existing) {
      await db.update(configuracion)
        .set({
          direccion,
          email,
          telefono,
          facebookUrl: facebookUrl || null,
          instagramUrl: instagramUrl || null,
          footerImagen: footerImagen || null,
          actualizadoEn: new Date(),
        })
        .where(eq(configuracion.id, existing.id));
    } else {
      await db.insert(configuracion).values({
        direccion,
        email,
        telefono,
        facebookUrl: facebookUrl || null,
        instagramUrl: instagramUrl || null,
        footerImagen: footerImagen || null,
      });
    }

    revalidatePath("/");
    revalidatePath("/admin/configuracion");
    
    return { success: true };
  } catch (error) {
    console.error("Error al actualizar configuración:", error);
    return { success: false, error: "No se pudo actualizar la configuración" };
  }
}
