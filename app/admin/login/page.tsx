'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Error al iniciar sesión');
        return;
      }

      router.push('/admin');
    } catch {
      setError('Error de conexión. Intente nuevamente.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4" style={{ backgroundColor: '#0f1117' }}>
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl" style={{ backgroundColor: 'var(--color-institucional)' }}>
            <span className="text-2xl font-bold text-white">AE</span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Panel Administrativo
          </h1>
          <p className="mt-1 text-sm text-neutral-400">
            Acrópolis Extraescolar
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-2xl p-8 shadow-2xl"
          style={{ backgroundColor: '#1a1d28', border: '1px solid rgba(255,255,255,0.08)' }}
        >
          {error && (
            <div className="mb-4 rounded-xl bg-red-500/10 px-4 py-3 text-sm text-red-400 border border-red-500/20">
              {error}
            </div>
          )}

          <div className="mb-5">
            <label
              htmlFor="login-email"
              className="mb-1.5 block text-sm font-medium text-neutral-300"
            >
              Correo electrónico
            </label>
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              className="w-full rounded-xl border border-neutral-700 bg-neutral-800 px-4 py-3 text-sm text-white outline-none transition-all placeholder:text-neutral-500 focus:border-[var(--color-institucional)] focus:ring-2 focus:ring-[var(--color-institucional)]/20"
              placeholder="admin@acropolis.cl"
            />
          </div>

          <div className="mb-6">
            <label
              htmlFor="login-password"
              className="mb-1.5 block text-sm font-medium text-neutral-300"
            >
              Contraseña
            </label>
            <input
              id="login-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              className="w-full rounded-xl border border-neutral-700 bg-neutral-800 px-4 py-3 text-sm text-white outline-none transition-all placeholder:text-neutral-500 focus:border-[var(--color-institucional)] focus:ring-2 focus:ring-[var(--color-institucional)]/20"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl px-6 py-3.5 text-sm font-semibold text-white shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg disabled:opacity-60 disabled:hover:translate-y-0"
            style={{ backgroundColor: 'var(--color-institucional)' }}
          >
            {loading ? 'Iniciando sesión…' : 'Iniciar Sesión'}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-neutral-500">
          Acceso restringido al personal autorizado
        </p>
      </div>
    </div>
  );
}
