'use client'

import { deleteCampana, getCampanaDependencies } from '@/app/actions/campanas';
import { DeleteButton } from '@/components/ui/DeleteButton';
import { CampanaModal } from './CampanaModal';
import { CampanaToggle } from './CampanaToggle';
import { useEffect, useState } from 'react';

type CampanaData = {
  id: number;
  nombre: string;
  descripcion: string | null;
  imagen: string | null;
  activa: boolean;
};

export function CampanaActions({ campana }: { campana: CampanaData }) {
  const [depCount, setDepCount] = useState(0);

  useEffect(() => {
    getCampanaDependencies(campana.id).then(setDepCount);
  }, [campana.id]);

  return (
    <div className="flex items-center justify-end gap-2">
      <CampanaToggle id={campana.id} activa={campana.activa} />
      <CampanaModal campana={campana} />
      <DeleteButton
        itemName={campana.nombre}
        dependencyCount={depCount}
        dependencyLabel="convocatorias"
        onDelete={() => deleteCampana(campana.id)}
      />
    </div>
  );
}
