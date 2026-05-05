import PopupForm from '../components/PopupForm';
import { createPopup } from '../actions';

export default function NuevoPopupPage() {
  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold tracking-tight text-neutral-100">
        Crear Nuevo Popup
      </h1>
      <PopupForm action={createPopup} />
    </div>
  );
}
