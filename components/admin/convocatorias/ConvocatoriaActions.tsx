'use client'

import { deleteConvocatoria, getConvocatoriaDependencies } from '@/app/actions/convocatorias';
import { DeleteButton } from '@/components/ui/DeleteButton';
import { ConvocatoriaModal } from './ConvocatoriaModal';
import { ConvocatoriaToggle } from './ConvocatoriaToggle';
import { ConvocatoriaDestacadoToggle } from './ConvocatoriaDestacadoToggle';
import { useEffect, useState } from 'react';

type Opcion = { id: number; nombre: string };

type ConvocatoriaRowData = {
  id: number;
  campanaId: number;
  catalogoId: number;
  cuposTotales: number;
  destacado: boolean;
  fechaInicio: string;
  fechaFin: string;
  estado: string;
};

export function ConvocatoriaActions({ convocatoria, campanas, catalogos }: { convocatoria: ConvocatoriaRowData; campanas: Opcion[]; catalogos: Opcion[] }) {
  const [depCount, setDepCount] = useState(0);

  useEffect(() => {
    getConvocatoriaDependencies(convocatoria.id).then(setDepCount);
  }, [convocatoria.id]);

  return (
    <div className="flex items-center justify-end gap-2">
      <ConvocatoriaDestacadoToggle id={convocatoria.id} destacado={convocatoria.destacado} />
      <ConvocatoriaToggle id={convocatoria.id} estado={convocatoria.estado} />
      <ConvocatoriaModal campanas={campanas} catalogos={catalogos} convocatoria={convocatoria} />
      <DeleteButton
        itemName={`Convocatoria #${convocatoria.id}`}
        dependencyCount={depCount}
        dependencyLabel="inscripciones"
        onDelete={() => deleteConvocatoria(convocatoria.id)}
      />
    </div>
  );
}

