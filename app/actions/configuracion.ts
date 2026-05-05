"use server";

import { db } from "@/lib/db";
import { configuracion } from "@/lib/db/schema";
import { eq, desc, ne } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth-guard";

export async function getConfiguracion() {
  try {
    const records = await db.select().from(configuracion).orderBy(desc(configuracion.id)).limit(1);
    let conf = records.length > 0 ? records[0] : null;
    
    // Si no existe, creamos una por defecto
    if (!conf) {
      const [newConf] = await db.insert(configuracion).values({
        direccion: "Av. Principal 1234, Ciudad",
        emails: [{ label: "Contacto", value: "extraescolar@acropolis.cl" }],
        telefonos: [{ label: "Principal", value: "+56 9 1234 5678" }],
        redesSociales: [],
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
  await requireAdmin();
  try {
    const direccion = formData.get("direccion") as string;
    const footerImagen = formData.get("footerImagen") as string;
    const mapaEmbedUrl = formData.get("mapaEmbedUrl") as string;

    // Parse JSON arrays from form
    const emailsRaw = formData.get("emails") as string;
    const telefonosRaw = formData.get("telefonos") as string;
    const redesSocialesRaw = formData.get("redesSociales") as string;

    const emails = emailsRaw ? JSON.parse(emailsRaw) : [];
    const telefonos = telefonosRaw ? JSON.parse(telefonosRaw) : [];
    const redesSociales = redesSocialesRaw ? JSON.parse(redesSocialesRaw) : [];

    // Verificar si existe la config
    const records = await db.select().from(configuracion).orderBy(desc(configuracion.id)).limit(1);
    const existing = records.length > 0 ? records[0] : null;
    
    if (existing) {
      await db.update(configuracion)
        .set({
          direccion,
          emails,
          telefonos,
          redesSociales,
          footerImagen: footerImagen || null,
          mapaEmbedUrl: mapaEmbedUrl || null,
          actualizadoEn: new Date(),
        })
        .where(eq(configuracion.id, existing.id));

      // Limpiar filas duplicadas si las hubiera
      await db.delete(configuracion).where(ne(configuracion.id, existing.id));
    } else {
      await db.insert(configuracion).values({
        direccion,
        emails,
        telefonos,
        redesSociales,
        footerImagen: footerImagen || null,
        mapaEmbedUrl: mapaEmbedUrl || null,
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
