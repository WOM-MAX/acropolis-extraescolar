'use client'

import { toggleDestacado } from '@/app/actions/convocatorias';
import { Star } from 'lucide-react';
import { useTransition } from 'react';

export function ConvocatoriaDestacadoToggle({ id, destacado }: { id: number; destacado: boolean }) {
  const [isPending, startTransition] = useTransition();

  return (
    <button
      onClick={() => startTransition(() => toggleDestacado(id, destacado))}
      disabled={isPending}
      title={destacado ? 'Quitar de destacados' : 'Destacar en slider'}
      className={`p-1 rounded transition-all ${
        destacado
          ? 'text-[#E6D444] hover:text-[#E6D444]/70'
          : 'text-neutral-600 hover:text-[#E6D444]'
      } ${isPending ? 'opacity-50' : ''}`}
    >
      <Star className={`w-4 h-4 ${destacado ? 'fill-current' : ''}`} />
    </button>
  );
}
