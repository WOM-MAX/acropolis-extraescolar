import { neon, neonConfig } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';

// CRÍTICO para Railway: Deshabilita el caché de conexiones para evitar el Keep-Alive infinito
// Permite que Neon vea 0 conexiones activas y se suspenda tras 5 minutos de inactividad.
neonConfig.fetchConnectionCache = false;

// Provide a dummy string during build time if DATABASE_URL is missing
const sql = neon(process.env.DATABASE_URL || 'postgres://dummy:dummy@dummy/dummy');
export const db = drizzle(sql);
