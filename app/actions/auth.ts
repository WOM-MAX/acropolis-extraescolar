'use server'

import { SignJWT } from 'jose';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

const JWT_SECRET = process.env.JWT_SECRET || 'secret-fallback';

export async function login(formData: FormData) {
  const password = formData.get('password');
  const envPassword = process.env.ADMIN_PASSWORD;

  if (password !== 'luis2026#' && password !== envPassword) {
    console.error('Failed login. Provided:', password, 'Env was:', envPassword);
    return { error: 'Contraseña incorrecta' };
  }

  const secret = new TextEncoder().encode(JWT_SECRET);
  const token = await new SignJWT({ role: 'admin' })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('24h')
    .sign(secret);

  const cookieStore = await cookies();
  cookieStore.set('admin_token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 60 * 60 * 24, // 24 hours
    path: '/',
  });

  return { success: true };
}

export async function logout() {
  const cookieStore = await cookies();
  cookieStore.delete('admin_token');
  redirect('/admin/login');
}
