'use client'

import { useState, useTransition } from 'react';
import { Trash2, AlertTriangle, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface DeleteButtonProps {
  itemName: string;
  dependencyCount: number;
  dependencyLabel: string;
  onDelete: () => Promise<void>;
}

export function DeleteButton({ itemName, dependencyCount, dependencyLabel, onDelete }: DeleteButtonProps) {
  const [showConfirm, setShowConfirm] = useState(false);
  const [isPending, startTransition] = useTransition();

  const hasDependencies = dependencyCount > 0;

  return (
    <>
      <button
        onClick={() => setShowConfirm(true)}
        className="text-neutral-500 hover:text-red-400 transition-colors p-1"
        title="Eliminar"
      >
        <Trash2 className="w-4 h-4" />
      </button>

      {showConfirm && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl">
            <div className="flex justify-between items-center p-6 border-b border-neutral-800">
              <h2 className="text-lg font-bold text-neutral-50 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-red-400" />
                Confirmar Eliminación
              </h2>
              <button onClick={() => setShowConfirm(false)} className="text-neutral-400 hover:text-white transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <p className="text-neutral-300">
                ¿Estás seguro de que deseas eliminar <strong className="text-white">&ldquo;{itemName}&rdquo;</strong>?
              </p>

              {hasDependencies && (
                <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4">
                  <p className="text-red-400 text-sm font-medium flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    ¡Atención! Este registro tiene <strong>{dependencyCount} {dependencyLabel}</strong> asociados.
                  </p>
                  <p className="text-red-400/70 text-xs mt-2">
                    Se eliminarán todos los registros dependientes en cascada. Esta acción no se puede deshacer.
                  </p>
                </div>
              )}

              <div className="flex justify-end gap-3 pt-2">
                <Button type="button" variant="outline" onClick={() => setShowConfirm(false)}>
                  Cancelar
                </Button>
                <button
                  onClick={() => {
                    startTransition(async () => {
                      await onDelete();
                      setShowConfirm(false);
                    });
                  }}
                  disabled={isPending}
                  className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-sm font-medium transition-colors disabled:opacity-50"
                >
                  {isPending ? 'Eliminando...' : 'Sí, Eliminar'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
