'use client'

import { useTransition } from 'react';
import { toggleEstadoConvocatoria } from '@/app/actions/convocatorias';

export function ConvocatoriaToggle({ id, estado }: { id: number, estado: string }) {
  const [isPending, startTransition] = useTransition();
  const isOpen = estado === 'ABIERTA';

  return (
    <button
      onClick={() => startTransition(() => toggleEstadoConvocatoria(id, estado))}
      disabled={isPending}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-[#E6D444] focus:ring-offset-2 focus:ring-offset-neutral-900 ${
        isOpen ? 'bg-[#E6D444]' : 'bg-neutral-700'
      } ${isPending ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
          isOpen ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </button>
  );
}
