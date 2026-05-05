import { db } from '@/lib/db';
import { popups } from '@/lib/db/schema';
import { eq } from 'drizzle-orm';
import { notFound } from 'next/navigation';
import PopupForm from '../../components/PopupForm';
import { updatePopup } from '../../actions';

export default async function EditarPopupPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const popupId = parseInt(id, 10);

  const results = await db.select().from(popups).where(eq(popups.id, popupId)).limit(1);
  if (results.length === 0) return notFound();

  const popup = results[0];

  const boundAction = updatePopup.bind(null, popup.id);

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold tracking-tight text-neutral-100">
        Editar Popup: {popup.titulo}
      </h1>
      <PopupForm
        initialData={{
          ...popup,
          imagenUrl: popup.imagenUrl || null,
          botonTexto: popup.botonTexto || null,
          botonUrl: popup.botonUrl || null,
        }}
        action={boundAction}
      />
    </div>
  );
}
