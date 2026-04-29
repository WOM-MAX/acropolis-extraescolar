'use client'

import { useTransition } from 'react';
import { toggleCampana } from '@/app/actions/campanas';

export function CampanaToggle({ id, activa }: { id: number, activa: boolean }) {
  const [isPending, startTransition] = useTransition();

  return (
    <button
      onClick={() => startTransition(() => toggleCampana(id, !activa))}
      disabled={isPending}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-[#E6D444] focus:ring-offset-2 focus:ring-offset-neutral-900 ${
        activa ? 'bg-[#E6D444]' : 'bg-neutral-700'
      } ${isPending ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
          activa ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </button>
  );
}
