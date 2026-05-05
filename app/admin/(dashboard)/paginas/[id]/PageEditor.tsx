'use client';

import { useState } from 'react';
import { toast } from 'react-hot-toast';
import { addSeccion, updateSeccionConfig, deleteSeccion, updateOrdenSecciones, updateSeccionActiva, updatePaginaSeo } from './actions';
import { updatePaginaStatus } from '../actions';
import { Plus, Trash2, Edit3, ArrowUp, ArrowDown, Layout, Type, Image as ImageIcon, Eye, EyeOff, Settings, Save, Globe, Lock } from 'lucide-react';
import BlockFormModal from './BlockFormModal';

type Seccion = {
  id: number;
  paginaId: number;
  tipoBloque: string;
  orden: number;
  configuracion: any;
  estadoActivo?: boolean;
};

export default function PageEditor({ pagina, initialSecciones }: { pagina: any, initialSecciones: Seccion[] }) {
  const [secciones, setSecciones] = useState<Seccion[]>(initialSecciones);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSeccion, setEditingSeccion] = useState<Seccion | null>(null);
  const [isActive, setIsActive] = useState(pagina.activo);
  const [togglingStatus, setTogglingStatus] = useState(false);
  
  const [showSeoPanel, setShowSeoPanel] = useState(false);
  const [seoTitle, setSeoTitle] = useState(pagina.titulo || '');
  const [seoDescription, setSeoDescription] = useState(pagina.seoDescription || '');
  const [savingSeo, setSavingSeo] = useState(false);

  const handleSaveSeo = async () => {
    setSavingSeo(true);
    const res = await updatePaginaSeo(pagina.id, seoTitle, seoDescription);
    if (res.success) {
      toast.success('Metadatos SEO guardados');
      setShowSeoPanel(false);
    } else {
      toast.error(res.error || 'Error al guardar SEO');
    }
    setSavingSeo(false);
  };

  const handleToggleStatus = async () => {
    setTogglingStatus(true);
    const newStatus = !isActive;
    const res = await updatePaginaStatus(pagina.id, newStatus);
    if (res.success) {
      setIsActive(newStatus);
      toast.success(newStatus ? 'Página publicada' : 'Página movida a borrador');
    } else {
      toast.error('Error al cambiar el estado de la página');
    }
    setTogglingStatus(false);
  };

  const moveReorder = async (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === secciones.length - 1) return;

    const newLista = [...secciones];
    const item = newLista[index];
    const swapIndex = direction === 'up' ? index - 1 : index + 1;
    
    newLista[index] = newLista[swapIndex];
    newLista[swapIndex] = item;

    const ordered = newLista.map((s, i) => ({ ...s, orden: i }));
    setSecciones(ordered);

    await updateOrdenSecciones(ordered.map(s => ({ id: s.id, orden: s.orden })));
    toast.success('Orden actualizado');
  };

  const handleAdd = () => {
    setEditingSeccion(null);
    setIsModalOpen(true);
  };

  const handleEdit = (seccion: Seccion) => {
    setEditingSeccion(seccion);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm('¿Estás seguro de eliminar este bloque?')) return;
    
    setLoading(true);
    const res = await deleteSeccion(id);
    if (res.success) {
      setSecciones(secciones.filter(s => s.id !== id));
      toast.success('Bloque eliminado');
    } else {
      toast.error(res.error || 'Error al eliminar');
    }
    setLoading(false);
  };

  const handleSaveModal = async (tipoBloque: string, configuracion: any) => {
    setLoading(true);
    if (editingSeccion) {
      const res = await updateSeccionConfig(editingSeccion.id, configuracion);
      if (res.success) {
        setSecciones(secciones.map(s => s.id === editingSeccion.id ? { ...s, configuracion } : s));
        toast.success('Configuración guardada');
      } else {
        toast.error(res.error || 'Error al guardar');
      }
    } else {
      const nuevoOrden = secciones.length > 0 ? Math.max(...secciones.map(s => s.orden)) + 1 : 0;
      const res = await addSeccion(pagina.id, tipoBloque, nuevoOrden, configuracion);
      if (res.success && res.data) {
        setSecciones([...secciones, res.data as Seccion]);
        toast.success('Nuevo bloque añadido');
      } else {
        toast.error(res.error || 'Error al crear bloque');
      }
    }
    setLoading(false);
    setIsModalOpen(false);
  };

  const getIconForType = (tipo: string) => {
    switch (tipo) {
      case 'HERO': return <Layout size={20} className="text-blue-400" />;
      case 'TEXTO': return <Type size={20} className="text-purple-400" />;
      case 'IMAGEN': return <ImageIcon size={20} className="text-green-400" />;
      default: return <Layout size={20} className="text-neutral-400" />;
    }
  };

  const inputClass = "w-full rounded-xl border border-neutral-700 bg-neutral-800 px-4 py-2.5 text-sm text-neutral-100 outline-none transition-all placeholder:text-neutral-500 focus:border-[var(--color-institucional)] focus:ring-2 focus:ring-[var(--color-institucional)]/20";

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Botones Superiores */}
      <div className="flex justify-end gap-3 mb-2 flex-wrap">
        <button
          onClick={handleToggleStatus}
          disabled={togglingStatus}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors disabled:opacity-50 ${isActive ? 'bg-green-500/10 text-green-400 border border-green-500/20 hover:bg-green-500/20' : 'bg-neutral-800 text-neutral-400 border border-neutral-700 hover:bg-neutral-700'}`}
        >
          {isActive ? <Globe size={16} /> : <Lock size={16} />}
          {isActive ? 'Página Pública' : 'Modo Borrador'}
        </button>

        <button
          onClick={() => setShowSeoPanel(!showSeoPanel)}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${showSeoPanel ? 'bg-[var(--color-institucional)] text-white' : 'bg-neutral-800 border border-neutral-700 text-neutral-400 hover:bg-neutral-700'}`}
        >
          <Settings size={16} />
          {showSeoPanel ? 'Ocultar SEO' : 'Configurar SEO'}
        </button>
      </div>

      {/* SEO Panel */}
      {showSeoPanel && (
        <div className="bg-neutral-900 rounded-xl border border-neutral-800 p-6 shadow-sm mb-6">
          <h3 className="text-lg font-bold text-neutral-100 mb-4">Metadatos y SEO</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-neutral-300 mb-1">Título de la Página (Meta Title)</label>
              <input type="text" value={seoTitle} onChange={(e) => setSeoTitle(e.target.value)} className={inputClass} placeholder="Ej: Taller de Robótica | Extraescolar Acrópolis" />
              <p className="text-xs text-neutral-500 mt-1">Este es el título que aparecerá en la pestaña del navegador y en Google.</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-neutral-300 mb-1">Descripción Breve (Meta Description)</label>
              <textarea value={seoDescription} onChange={(e) => setSeoDescription(e.target.value)} rows={3} className={inputClass} placeholder="Descripción corta (150-160 caracteres)..." />
            </div>
            <div className="flex justify-end pt-2">
              <button onClick={handleSaveSeo} disabled={savingSeo} className="flex items-center gap-2 bg-[var(--color-institucional)] text-white px-5 py-2.5 rounded-lg text-sm font-bold shadow hover:bg-[var(--color-institucional-light)] transition-colors disabled:opacity-50">
                <Save size={16} />
                {savingSeo ? 'Guardando...' : 'Guardar SEO'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Lista de Secciones */}
      {secciones.length === 0 ? (
        <div className="rounded-xl border-2 border-dashed border-neutral-700 bg-neutral-900 p-12 text-center">
          <Type size={32} className="mx-auto mb-3 text-neutral-600" />
          <h3 className="text-lg font-bold text-neutral-300">Página Vacía</h3>
          <p className="mt-1 text-sm text-neutral-500">Esta página no tiene bloques de contenido aún.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {secciones.map((seccion, index) => (
            <div key={seccion.id} className="flex items-center justify-between rounded-xl border border-neutral-800 bg-neutral-900 p-4 shadow-sm transition-all hover:border-neutral-700">
              <div className="flex items-center gap-4">
                <div className="flex flex-col gap-1">
                  <button onClick={() => moveReorder(index, 'up')} disabled={index === 0} className="text-neutral-600 disabled:opacity-30 hover:text-[#E6D444]">
                    <ArrowUp size={16} />
                  </button>
                  <button onClick={() => moveReorder(index, 'down')} disabled={index === secciones.length - 1} className="text-neutral-600 disabled:opacity-30 hover:text-[#E6D444]">
                    <ArrowDown size={16} />
                  </button>
                </div>
                
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-neutral-800">
                  {getIconForType(seccion.tipoBloque)}
                </div>

                <div>
                  <h4 className="font-bold text-neutral-200">{seccion.tipoBloque}</h4>
                  <p className="text-xs text-neutral-500 truncate max-w-xs sm:max-w-md">
                    {seccion.configuracion?.titulo || '(Sin título)'}
                  </p>
                </div>
              </div>

              <div className="flex gap-2">
                <button 
                  onClick={async () => {
                    const newVal = seccion.estadoActivo === undefined ? false : !seccion.estadoActivo;
                    const res = await updateSeccionActiva(seccion.id, newVal);
                    if (res.success) {
                      setSecciones(secciones.map(s => s.id === seccion.id ? { ...s, estadoActivo: newVal } : s));
                    }
                  }}
                  className={`rounded-lg p-2 transition-colors ${seccion.estadoActivo === false ? 'text-neutral-600 hover:text-neutral-400' : 'text-green-400 hover:text-green-300'}`}
                  title={seccion.estadoActivo === false ? 'Bloque oculto' : 'Bloque visible'}
                >
                  <EyeOff size={18} className={seccion.estadoActivo === false ? 'block' : 'hidden'} />
                  <Eye size={18} className={seccion.estadoActivo === false ? 'hidden' : 'block'} />
                </button>
                <button 
                  onClick={() => handleEdit(seccion)}
                  className="rounded-lg p-2 text-neutral-500 hover:bg-blue-500/10 hover:text-blue-400"
                >
                  <Edit3 size={18} />
                </button>
                <button 
                  onClick={() => handleDelete(seccion.id)}
                  disabled={loading}
                  className="rounded-lg p-2 text-neutral-500 hover:bg-red-500/10 hover:text-red-400 disabled:opacity-50"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Botón de Añadir */}
      <div className="flex justify-center pt-4">
        <button 
          onClick={handleAdd}
          className="flex items-center gap-2 rounded-full bg-[var(--color-institucional)] px-6 py-3 font-semibold text-white shadow hover:bg-[var(--color-institucional-light)] transition-colors"
        >
          <Plus size={20} />
          Añadir Nuevo Bloque
        </button>
      </div>

      {isModalOpen && (
        <BlockFormModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSave={handleSaveModal}
          initialData={editingSeccion}
        />
      )}
    </div>
  );
}
