import { useState, useEffect, useCallback } from 'react';
import { HiOutlinePlus, HiOutlinePencil, HiOutlineTrash } from 'react-icons/hi';
import Modal from '../../components/common/Modal';
import { thirdPartiesService } from '../../services/thirdParties.service';
import toast from 'react-hot-toast';
import { usePermissions } from '../../context/PermissionsContext';
import { useMasterPassword } from '../../context/MasterPasswordContext';

const STATUS: Record<string, { label: string; cls: string }> = {
  ACTIVO: { label: 'Activo', cls: 'badge-green' },
  INACTIVO: { label: 'Inactivo', cls: 'badge-red' },
  EN_VALIDACION: { label: 'En validación', cls: 'badge-yellow' },
};
const EMPTY = {
  name: '', documentNumber: '', legalRepresentative: '', address: '', phone: '', email: '',
  status: 'EN_VALIDACION', supportDocuments: '', observations: '',
};

export default function ThirdPartiesListPage() {
  const { can } = usePermissions();
  const { requireMaster } = useMasterPassword();
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [form, setForm] = useState({ ...EMPTY });
  const [saving, setSaving] = useState(false);
  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  const load = useCallback(async () => {
    setLoading(true);
    try { const r = await thirdPartiesService.getAll(); setItems(r.data || []); }
    catch { toast.error('Error al cargar terceros'); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const openCreate = () => { setEditId(null); setForm({ ...EMPTY }); setOpen(true); };
  const openEdit = (c: any) => {
    setEditId(c.id);
    setForm({ ...EMPTY, ...c, supportDocuments: c.supportDocuments || '', observations: c.observations || '' });
    setOpen(true);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...form, supportDocuments: form.supportDocuments || undefined, observations: form.observations || undefined };
      if (editId) { await thirdPartiesService.update(editId, payload); toast.success('Tercero actualizado'); }
      else { await thirdPartiesService.create(payload); toast.success('Tercero creado'); }
      setOpen(false); load();
    } catch (err: any) { toast.error(err?.response?.data?.message ?? 'Error al guardar'); }
    finally { setSaving(false); }
  };

  const remove = async (c: any) => {
    if (!confirm(`¿Eliminar el tercero ${c.name}?`)) return;
    const token = await requireMaster('delete_third_party', 'Eliminar tercero');
    if (!token) return;
    try { await thirdPartiesService.remove(c.id, token); setItems(p => p.filter(x => x.id !== c.id)); toast.success('Tercero eliminado'); }
    catch (err: any) { toast.error(err?.response?.data?.message ?? 'Error al eliminar'); }
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Terceros</h1>
          <p className="text-gray-500 dark:text-gray-400">{items.length} registro{items.length !== 1 ? 's' : ''}</p>
        </div>
        {can('terceros', 'crear') && (
          <button onClick={openCreate} className="btn-primary flex items-center gap-2">
            <HiOutlinePlus className="h-5 w-5" /> Nuevo Tercero
          </button>
        )}
      </div>

      <div className="card overflow-x-auto">
        {loading ? <p className="py-8 text-center text-gray-500">Cargando...</p>
          : items.length === 0 ? <p className="py-12 text-center text-gray-500">No hay terceros registrados</p>
          : (
          <table className="w-full text-left">
            <thead><tr className="border-b border-gray-200 dark:border-dark-300">
              <th className="px-4 py-3 text-sm font-medium text-gray-500">Razón social / nombre</th>
              <th className="px-4 py-3 text-sm font-medium text-gray-500">NIT / Documento</th>
              <th className="px-4 py-3 text-sm font-medium text-gray-500">Representante</th>
              <th className="px-4 py-3 text-sm font-medium text-gray-500">Teléfono</th>
              <th className="px-4 py-3 text-sm font-medium text-gray-500">Estado</th>
              <th className="px-4 py-3 text-sm font-medium text-gray-500">Acciones</th>
            </tr></thead>
            <tbody>
              {items.map(c => (
                <tr key={c.id} className="border-b border-gray-100 dark:border-dark-300 hover:bg-gray-50 dark:hover:bg-dark-300">
                  <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">{c.name}</td>
                  <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{c.documentNumber}</td>
                  <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{c.legalRepresentative}</td>
                  <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{c.phone}</td>
                  <td className="px-4 py-3"><span className={STATUS[c.status]?.cls || 'badge-yellow'}>{STATUS[c.status]?.label || c.status}</span></td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {can('terceros', 'editar') && <button onClick={() => openEdit(c)} className="text-brand-500 hover:text-brand-600"><HiOutlinePencil className="h-5 w-5" /></button>}
                      {can('terceros', 'eliminar') && <button onClick={() => remove(c)} className="text-red-400 hover:text-red-600"><HiOutlineTrash className="h-5 w-5" /></button>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={editId ? 'Editar Tercero' : 'Nuevo Tercero'} size="lg">
        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Razón social o nombre completo *</label>
              <input className="input" value={form.name} onChange={e => set('name', e.target.value)} required />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">NIT o documento *</label>
              <input className="input" value={form.documentNumber} onChange={e => set('documentNumber', e.target.value)} required />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Representante legal / contacto *</label>
              <input className="input" value={form.legalRepresentative} onChange={e => set('legalRepresentative', e.target.value)} required />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Dirección *</label>
              <input className="input" value={form.address} onChange={e => set('address', e.target.value)} required />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Teléfono *</label>
              <input className="input" value={form.phone} onChange={e => set('phone', e.target.value)} required />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Correo electrónico *</label>
              <input type="email" className="input" value={form.email} onChange={e => set('email', e.target.value)} required />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Estado *</label>
              <select className="input" value={form.status} onChange={e => set('status', e.target.value)}>
                <option value="EN_VALIDACION">En validación</option>
                <option value="ACTIVO">Activo</option>
                <option value="INACTIVO">Inactivo</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Documentos soporte (enlaces: RUT, cámara de comercio...)</label>
              <textarea className="input" rows={2} value={form.supportDocuments} onChange={e => set('supportDocuments', e.target.value)} />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Observaciones</label>
              <textarea className="input" rows={2} value={form.observations} onChange={e => set('observations', e.target.value)} />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setOpen(false)} className="btn-secondary">Cancelar</button>
            <button type="submit" disabled={saving} className="btn-primary disabled:opacity-50">{saving ? 'Guardando...' : editId ? 'Guardar cambios' : 'Crear'}</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
