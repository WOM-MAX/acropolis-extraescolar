import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';

// Provide a dummy string during build time if DATABASE_URL is missing
const sql = neon(process.env.DATABASE_URL || 'postgres://dummy:dummy@dummy/dummy');
export const db = drizzle(sql);
