'use client'

import { deleteCatalogo, getCatalogoDependencies } from '@/app/actions/catalogo';
import { DeleteButton } from '@/components/ui/DeleteButton';
import { CatalogoModal } from './CatalogoModal';
import { useEffect, useState } from 'react';

type CatalogoData = {
  id: number;
  nombre: string;
  descripcion: string | null;
  descripcionCorta: string | null;
  tipoActividad: string;
  nivel: string;
  imagen: string | null;
  profesorNombre: string;
  profesorResena: string | null;
  requisitos: string | null;
  dirigidoA: string | null;
  materiales: string | null;
};

export function CatalogoActions({ taller }: { taller: CatalogoData }) {
  const [depCount, setDepCount] = useState(0);

  useEffect(() => {
    getCatalogoDependencies(taller.id).then(setDepCount);
  }, [taller.id]);

  return (
    <div className="flex items-center justify-end gap-2">
      <CatalogoModal taller={taller} />
      <DeleteButton
        itemName={taller.nombre}
        dependencyCount={depCount}
        dependencyLabel="convocatorias"
        onDelete={() => deleteCatalogo(taller.id)}
      />
    </div>
  );
}
