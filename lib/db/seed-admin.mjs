import 'dotenv/config';
import { neon } from '@neondatabase/serverless';
import bcrypt from 'bcryptjs';

const sql = neon(process.env.DATABASE_URL);

async function seedAdmin() {
  console.log('🔐 Creando usuario administrador...');

  const email = 'admin@acropolis.cl';
  const password = 'Admin2026!';
  const passwordHash = await bcrypt.hash(password, 12);

  // Check if admin already exists
  const existing = await sql`SELECT id FROM admin_users WHERE email = ${email}`;
  if (existing.length > 0) {
    console.log('⚠️  El usuario admin ya existe, actualizando contraseña...');
    await sql`UPDATE admin_users SET password_hash = ${passwordHash} WHERE email = ${email}`;
  } else {
    await sql`INSERT INTO admin_users (email, password_hash) VALUES (${email}, ${passwordHash})`;
  }

  console.log('✅ Admin creado/actualizado:');
  console.log(`   Email: ${email}`);
  console.log(`   Password: ${password}`);
  console.log('\n⚠️  Cambia esta contraseña en producción!');
}

seedAdmin().catch(console.error);
