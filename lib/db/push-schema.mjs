import 'dotenv/config';
import { neon } from '@neondatabase/serverless';

const sql = neon(process.env.DATABASE_URL);

async function pushSchema() {
  console.log('🔄 Pushing schema changes to database...');
  
  try {
    // 1. Drop old columns from configuracion that we're replacing
    await sql`ALTER TABLE "configuracion" DROP COLUMN IF EXISTS "email"`;
    await sql`ALTER TABLE "configuracion" DROP COLUMN IF EXISTS "telefono"`;
    await sql`ALTER TABLE "configuracion" DROP COLUMN IF EXISTS "facebook_url"`;
    await sql`ALTER TABLE "configuracion" DROP COLUMN IF EXISTS "instagram_url"`;
    console.log('✅ Cleaned up old configuracion columns');

    // 2. Add new columns to configuracion
    await sql`ALTER TABLE "configuracion" ADD COLUMN IF NOT EXISTS "redes_sociales" jsonb DEFAULT '[]'::jsonb NOT NULL`;
    await sql`ALTER TABLE "configuracion" ADD COLUMN IF NOT EXISTS "telefonos" jsonb DEFAULT '[]'::jsonb NOT NULL`;
    await sql`ALTER TABLE "configuracion" ADD COLUMN IF NOT EXISTS "emails" jsonb DEFAULT '[]'::jsonb NOT NULL`;
    await sql`ALTER TABLE "configuracion" ADD COLUMN IF NOT EXISTS "mapa_embed_url" text`;
    // Make direccion nullable (drop NOT NULL)
    await sql`ALTER TABLE "configuracion" ALTER COLUMN "direccion" DROP NOT NULL`;
    console.log('✅ Updated configuracion table');

    // 3. Create admin_users table
    await sql`
      CREATE TABLE IF NOT EXISTS "admin_users" (
        "id" serial PRIMARY KEY,
        "email" varchar(255) NOT NULL UNIQUE,
        "password_hash" text NOT NULL,
        "created_at" timestamp DEFAULT now() NOT NULL
      )
    `;
    console.log('✅ Created admin_users table');

    // 4. Create popups table
    await sql`
      CREATE TABLE IF NOT EXISTS "popups" (
        "id" serial PRIMARY KEY,
        "titulo" varchar(80) NOT NULL,
        "contenido" text NOT NULL,
        "imagen_url" text,
        "tipo" varchar(20) NOT NULL,
        "boton_texto" varchar(50),
        "boton_url" text,
        "posicion" varchar(50) DEFAULT 'inferior-derecha' NOT NULL,
        "estilo_imagen" varchar(50) DEFAULT 'encabezado' NOT NULL,
        "color_fondo" varchar(50) DEFAULT '#ffffff' NOT NULL,
        "color_texto" varchar(50) DEFAULT '#111827' NOT NULL,
        "color_boton" varchar(50) DEFAULT '#111827' NOT NULL,
        "tamano_titulo" varchar(20) DEFAULT 'md' NOT NULL,
        "fecha_inicio" date NOT NULL,
        "fecha_fin" date NOT NULL,
        "activo" boolean DEFAULT true NOT NULL,
        "frecuencia" varchar(20) NOT NULL,
        "prioridad" integer DEFAULT 5 NOT NULL,
        "created_at" timestamp DEFAULT now() NOT NULL,
        "updated_at" timestamp DEFAULT now() NOT NULL
      )
    `;
    console.log('✅ Created popups table');

    // 5. Create paginas table
    await sql`
      CREATE TABLE IF NOT EXISTS "paginas" (
        "id" serial PRIMARY KEY,
        "titulo" varchar(150) NOT NULL,
        "slug" varchar(150) NOT NULL UNIQUE,
        "activo" boolean DEFAULT true NOT NULL,
        "mostrar_en_menu" boolean DEFAULT true NOT NULL,
        "orden_menu" integer DEFAULT 0 NOT NULL,
        "seo_description" varchar(300),
        "created_at" timestamp DEFAULT now() NOT NULL,
        "updated_at" timestamp DEFAULT now() NOT NULL
      )
    `;
    console.log('✅ Created paginas table');

    // 6. Create pagina_secciones table
    await sql`
      CREATE TABLE IF NOT EXISTS "pagina_secciones" (
        "id" serial PRIMARY KEY,
        "pagina_id" integer NOT NULL REFERENCES "paginas"("id") ON DELETE CASCADE,
        "tipo_bloque" varchar(50) NOT NULL,
        "orden" integer DEFAULT 0 NOT NULL,
        "configuracion" jsonb DEFAULT '{}'::jsonb NOT NULL,
        "estado_activo" boolean DEFAULT true NOT NULL,
        "created_at" timestamp DEFAULT now() NOT NULL,
        "updated_at" timestamp DEFAULT now() NOT NULL
      )
    `;
    console.log('✅ Created pagina_secciones table');

    console.log('\n🎉 All schema changes applied successfully!');
  } catch (error) {
    console.error('❌ Error pushing schema:', error);
    process.exit(1);
  }
}

pushSchema();
