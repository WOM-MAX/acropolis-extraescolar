'use client';

import { Trash2 } from 'lucide-react';

interface DeleteFormButtonProps {
  id: number;
  action: (id: number) => Promise<void>;
  confirmMessage?: string;
}

export default function DeleteFormButton({
  id,
  action,
  confirmMessage = '¿Estás seguro de eliminar este elemento?',
}: DeleteFormButtonProps) {
  return (
    <form
      action={async () => {
        if (confirm(confirmMessage)) {
          await action(id);
        }
      }}
    >
      <button
        type="submit"
        className="rounded-xl p-2 text-neutral-500 transition-colors hover:bg-red-500/10 hover:text-red-400"
        title="Eliminar"
      >
        <Trash2 size={18} />
      </button>
    </form>
  );
}
