import { pgTable, serial, text, timestamp, integer, boolean, uuid } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// 1. Campañas: Agrupador superior (ej. "Talleres Semestre 1")
export const campanas = pgTable('campanas', {
  id: serial('id').primaryKey(),
  nombre: text('nombre').notNull(),
  descripcion: text('descripcion'),
  imagen: text('imagen'),
  activa: boolean('activa').default(true).notNull(),
  creadoEn: timestamp('creado_en').defaultNow().notNull(),
});

// 2. Catálogo: Plantilla del evento
export const catalogo = pgTable('catalogo', {
  id: serial('id').primaryKey(),
  nombre: text('nombre').notNull(),
  descripcion: text('descripcion'),
  descripcionCorta: text('descripcion_corta'),  // Máx 120 chars, para cards públicas
  tipoActividad: text('tipo_actividad').default('TALLER').notNull(), // TALLER|CURSO|CONVERSATORIO|RECITAL|CAMPEONATO|OTRO
  nivel: text('nivel').default('TODOS').notNull(), // BASICO|INTERMEDIO|AVANZADO|TODOS
  imagen: text('imagen'), // URL de Cloudinary
  profesorNombre: text('profesor_nombre').notNull(),
  profesorResena: text('profesor_resena'),
  requisitos: text('requisitos'),
  dirigidoA: text('dirigido_a'),
  materiales: text('materiales'),
  creadoEn: timestamp('creado_en').defaultNow().notNull(),
});

// 3. Convocatorias: Instancia específica con fechas y límite de cupos
export const convocatorias = pgTable('convocatorias', {
  id: serial('id').primaryKey(),
  campanaId: integer('campana_id').references(() => campanas.id).notNull(),
  catalogoId: integer('catalogo_id').references(() => catalogo.id).notNull(),
  destacado: boolean('destacado').default(false).notNull(), // Toggle para slider VIP
  cuposTotales: integer('cupos_totales').notNull(),
  cuposDisponibles: integer('cupos_disponibles').notNull(),
  fechaInicio: timestamp('fecha_inicio').notNull(),
  fechaFin: timestamp('fecha_fin').notNull(),
  estado: text('estado').notNull().default('ABIERTA'), // ABIERTA, CERRADA, LISTA_ESPERA
  creadoEn: timestamp('creado_en').defaultNow().notNull(),
});

// 4. Inscripciones: Registro del usuario
export const inscripciones = pgTable('inscripciones', {
  id: uuid('id').defaultRandom().primaryKey(),
  convocatoriaId: integer('convocatoria_id').references(() => convocatorias.id).notNull(),
  alumnoNombre: text('alumno_nombre').notNull(),
  alumnoRut: text('alumno_rut').notNull(),
  apoderadoNombre: text('apoderado_nombre').notNull(),
  apoderadoEmail: text('apoderado_email').notNull(), // Must be @colegioacropolis.cl
  estado: text('estado').notNull().default('CONFIRMADA'), // CONFIRMADA, LISTA_ESPERA, CANCELADA
  creadoEn: timestamp('creado_en').defaultNow().notNull(),
});

export const campanasRelations = relations(campanas, ({ many }) => ({
  convocatorias: many(convocatorias),
}));

export const catalogoRelations = relations(catalogo, ({ many }) => ({
  convocatorias: many(convocatorias),
}));

export const convocatoriasRelations = relations(convocatorias, ({ one, many }) => ({
  campana: one(campanas, {
    fields: [convocatorias.campanaId],
    references: [campanas.id],
  }),
  catalogo: one(catalogo, {
    fields: [convocatorias.catalogoId],
    references: [catalogo.id],
  }),
  inscripciones: many(inscripciones),
}));

export const inscripcionesRelations = relations(inscripciones, ({ one }) => ({
  convocatoria: one(convocatorias, {
    fields: [inscripciones.convocatoriaId],
    references: [convocatorias.id],
  }),
}));

// 5. Configuración del Sitio (Footer y Contacto)
export const configuracion = pgTable('configuracion', {
  id: serial('id').primaryKey(),
  direccion: text('direccion').default('Av. Principal 1234, Ciudad').notNull(),
  email: text('email').default('extraescolar@acropolis.cl').notNull(),
  telefono: text('telefono').default('+56 9 1234 5678').notNull(),
  facebookUrl: text('facebook_url'),
  instagramUrl: text('instagram_url'),
  footerImagen: text('footer_imagen'), // URL de Cloudinary
  actualizadoEn: timestamp('actualizado_en').defaultNow().notNull(),
});
