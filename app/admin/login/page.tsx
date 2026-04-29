'use client'

import { useState } from 'react';
import { login } from '@/app/actions/auth';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import Image from 'next/image';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    setError(null);
    try {
      const res = await login(formData);
      if (res?.error) {
        setError(res.error);
        setLoading(false);
      } else if (res?.success) {
        router.push('/admin');
        router.refresh();
      }
    } catch (err) {
      setError('Ocurrió un error al iniciar sesión');
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-neutral-950 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <Image
          src="/logo.png"
          alt="Escudo Colegio Acrópolis"
          width={64}
          height={64}
          className="rounded-full border border-neutral-700 shadow-lg mx-auto mb-6"
        />
        <h2 className="mt-4 text-center text-3xl font-extrabold text-neutral-50">
          Admin Acrópolis <span className="text-[#E6D444]">Extraescolar</span>
        </h2>
        <p className="mt-2 text-center text-sm text-neutral-400">
          Acceso exclusivo para coordinadores
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-neutral-900 py-8 px-4 shadow-xl border border-neutral-800 sm:rounded-2xl sm:px-10">
          <form action={handleSubmit} className="space-y-6">
            {error && (
              <div className="p-3 bg-red-900/50 border border-red-500/50 rounded-lg text-sm text-red-200">
                {error}
              </div>
            )}
            
            <div>
              <label className="block text-sm font-medium text-neutral-300 mb-2">
                Contraseña de Acceso
              </label>
              <Input
                name="password"
                type="password"
                required
                placeholder="Ingresa la clave..."
                className="w-full"
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              className="w-full"
              disabled={loading}
            >
              {loading ? 'Verificando...' : 'Entrar al Panel'}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
