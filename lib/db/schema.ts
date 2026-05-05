import { pgTable, serial, text, varchar, timestamp, integer, boolean, uuid, date, jsonb } from 'drizzle-orm/pg-core';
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
  redesSociales: jsonb('redes_sociales').default([]).notNull(),
  telefonos: jsonb('telefonos').default([]).notNull(),
  emails: jsonb('emails').default([]).notNull(),
  direccion: text('direccion').default('Av. Principal 1234, Ciudad'),
  footerImagen: text('footer_imagen'), // URL de Cloudinary
  mapaEmbedUrl: text('mapa_embed_url'),
  actualizadoEn: timestamp('actualizado_en').defaultNow().notNull(),
});

// ============================================================
// INFRAESTRUCTURA CMS BASE
// ============================================================

// 6. Admin Users: Usuarios administradores del dashboard
export const adminUsers = pgTable('admin_users', {
  id: serial('id').primaryKey(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

// 7. Popups: Ventanas emergentes para noticias importantes
export const popups = pgTable('popups', {
  id: serial('id').primaryKey(),
  titulo: varchar('titulo', { length: 80 }).notNull(),
  contenido: text('contenido').notNull(),
  imagenUrl: text('imagen_url'),
  tipo: varchar('tipo', { length: 20 }).notNull(), // 'info' | 'urgente' | 'matricula' | 'evento' | etc.
  botonTexto: varchar('boton_texto', { length: 50 }),
  botonUrl: text('boton_url'),
  posicion: varchar('posicion', { length: 50 }).default('inferior-derecha').notNull(),
  estiloImagen: varchar('estilo_imagen', { length: 50 }).default('encabezado').notNull(),
  colorFondo: varchar('color_fondo', { length: 50 }).default('#ffffff').notNull(),
  colorTexto: varchar('color_texto', { length: 50 }).default('#111827').notNull(),
  colorBoton: varchar('color_boton', { length: 50 }).default('#111827').notNull(),
  tamanoTitulo: varchar('tamano_titulo', { length: 20 }).default('md').notNull(),
  fechaInicio: date('fecha_inicio').notNull(),
  fechaFin: date('fecha_fin').notNull(),
  activo: boolean('activo').default(true).notNull(),
  frecuencia: varchar('frecuencia', { length: 20 }).notNull(), // 'siempre' | 'una_vez' | 'una_vez_por_dia'
  prioridad: integer('prioridad').default(5).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 8. Páginas: Gestión de páginas dinámicas del sitio (Page Builder API)
export const paginas = pgTable('paginas', {
  id: serial('id').primaryKey(),
  titulo: varchar('titulo', { length: 150 }).notNull(),
  slug: varchar('slug', { length: 150 }).notNull().unique(), // Ej: '/talleres'
  activo: boolean('activo').default(true).notNull(),
  mostrarEnMenu: boolean('mostrar_en_menu').default(true).notNull(),
  ordenMenu: integer('orden_menu').default(0).notNull(),
  seoDescription: varchar('seo_description', { length: 300 }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// 9. Secciones: Bloques inyectados en las páginas (Page Builder API)
export const paginaSecciones = pgTable('pagina_secciones', {
  id: serial('id').primaryKey(),
  paginaId: integer('pagina_id').references(() => paginas.id, { onDelete: 'cascade' }).notNull(),
  tipoBloque: varchar('tipo_bloque', { length: 50 }).notNull(), // Ej: 'HERO', 'TEXTO_ENRIQUECIDO', 'GRILLA_TALLERES'
  orden: integer('orden').default(0).notNull(),
  configuracion: jsonb('configuracion').default({}).notNull(),
  estadoActivo: boolean('estado_activo').default(true).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});
