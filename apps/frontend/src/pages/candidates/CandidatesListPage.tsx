import { useState, useEffect, useCallback } from 'react';
import { HiOutlinePlus, HiOutlinePencil, HiOutlineTrash } from 'react-icons/hi';
import Modal from '../../components/common/Modal';
import { candidatesService } from '../../services/candidates.service';
import { usersService } from '../../services/users.service';
import toast from 'react-hot-toast';
import { usePermissions } from '../../context/PermissionsContext';
import { useMasterPassword } from '../../context/MasterPasswordContext';

const STATUS: Record<string, { label: string; cls: string }> = {
  PENDIENTE: { label: 'Pendiente', cls: 'badge-yellow' },
  EN_REVISION: { label: 'En revisión', cls: 'badge-blue' },
  APROBADA: { label: 'Aprobada', cls: 'badge-green' },
  RECHAZADA: { label: 'Rechazada', cls: 'badge-red' },
  INCOMPLETA: { label: 'Incompleta', cls: 'badge-yellow' },
};
const CHECKLIST = [
  'Hoja de vida', 'Copia del documento de identidad', 'Certificados de estudio / diplomas',
  'Certificados laborales', 'Certificado de afiliación a EPS y pensión',
  'Antecedentes judiciales, disciplinarios y fiscales', 'Referencias personales / laborales',
  'Libreta militar (si aplica)', 'Certificación bancaria', 'Exámenes médicos de ingreso',
];
const fmtDate = (d: any) => (d ? new Date(d).toLocaleDateString('es-CO') : '—');
const EMPTY = {
  fullName: '', documentType: 'CC', documentNumber: '', appliedPosition: '', phone: '', email: '',
  receptionDate: new Date().toISOString().split('T')[0], reviewerId: '', status: 'PENDIENTE', observations: '',
};

export default function CandidatesListPage() {
  const { can } = usePermissions();
  const { requireMaster } = useMasterPassword();
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [users, setUsers] = useState<{ id: string; firstName: string; lastName: string }[]>([]);
  const [form, setForm] = useState({ ...EMPTY });
  const [checklist, setChecklist] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));
  const toggle = (d: string) => setChecklist(p => p.includes(d) ? p.filter(x => x !== d) : [...p, d]);

  const load = useCallback(async () => {
    setLoading(true);
    try { const r = await candidatesService.getAll(); setItems(r.data || []); }
    catch { toast.error('Error al cargar hojas de vida'); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);
  useEffect(() => { if (open) usersService.getAssignable().then(setUsers).catch(() => {}); }, [open]);

  const openCreate = () => { setEditId(null); setForm({ ...EMPTY }); setChecklist([]); setOpen(true); };
  const openEdit = (c: any) => {
    setEditId(c.id);
    setForm({
      ...EMPTY, ...c,
      receptionDate: c.receptionDate ? String(c.receptionDate).slice(0, 10) : '',
      reviewerId: c.reviewerId || '', observations: c.observations || '',
    });
    setChecklist(Array.isArray(c.documentsChecklist) ? c.documentsChecklist : []);
    setOpen(true);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form, documentsChecklist: checklist,
        reviewerId: form.reviewerId || undefined, observations: form.observations || undefined,
      };
      if (editId) { await candidatesService.update(editId, payload); toast.success('Hoja de vida actualizada'); }
      else { await candidatesService.create(payload); toast.success('Hoja de vida creada'); }
      setOpen(false); load();
    } catch (err: any) { toast.error(err?.response?.data?.message ?? 'Error al guardar'); }
    finally { setSaving(false); }
  };

  const remove = async (c: any) => {
    if (!confirm(`¿Eliminar la hoja de vida de ${c.fullName}?`)) return;
    const token = await requireMaster('delete_candidate', 'Eliminar hoja de vida');
    if (!token) return;
    try { await candidatesService.remove(c.id, token); setItems(p => p.filter(x => x.id !== c.id)); toast.success('Hoja de vida eliminada'); }
    catch (err: any) { toast.error(err?.response?.data?.message ?? 'Error al eliminar'); }
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Hojas de vida</h1>
          <p className="text-gray-500 dark:text-gray-400">{items.length} candidato{items.length !== 1 ? 's' : ''}</p>
        </div>
        {can('candidatos', 'crear') && (
          <button onClick={openCreate} className="btn-primary flex items-center gap-2">
            <HiOutlinePlus className="h-5 w-5" /> Nueva Hoja de vida
          </button>
        )}
      </div>

      <div className="card overflow-x-auto">
        {loading ? <p className="py-8 text-center text-gray-500">Cargando...</p>
          : items.length === 0 ? <p className="py-12 text-center text-gray-500">No hay hojas de vida registradas</p>
          : (
          <table className="w-full text-left">
            <thead><tr className="border-b border-gray-200 dark:border-dark-300">
              <th className="px-4 py-3 text-sm font-medium text-gray-500">Nombre</th>
              <th className="px-4 py-3 text-sm font-medium text-gray-500">Documento</th>
              <th className="px-4 py-3 text-sm font-medium text-gray-500">Cargo</th>
              <th className="px-4 py-3 text-sm font-medium text-gray-500">Recepción</th>
              <th className="px-4 py-3 text-sm font-medium text-gray-500">Docs.</th>
              <th className="px-4 py-3 text-sm font-medium text-gray-500">Estado</th>
              <th className="px-4 py-3 text-sm font-medium text-gray-500">Acciones</th>
            </tr></thead>
            <tbody>
              {items.map(c => (
                <tr key={c.id} className="border-b border-gray-100 dark:border-dark-300 hover:bg-gray-50 dark:hover:bg-dark-300">
                  <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">{c.fullName}</td>
                  <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{c.documentType}: {c.documentNumber}</td>
                  <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{c.appliedPosition}</td>
                  <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{fmtDate(c.receptionDate)}</td>
                  <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{(c.documentsChecklist?.length ?? 0)}/{CHECKLIST.length}</td>
                  <td className="px-4 py-3"><span className={STATUS[c.status]?.cls || 'badge-yellow'}>{STATUS[c.status]?.label || c.status}</span></td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {can('candidatos', 'editar') && <button onClick={() => openEdit(c)} className="text-brand-500 hover:text-brand-600"><HiOutlinePencil className="h-5 w-5" /></button>}
                      {can('candidatos', 'eliminar') && <button onClick={() => remove(c)} className="text-red-400 hover:text-red-600"><HiOutlineTrash className="h-5 w-5" /></button>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={editId ? 'Editar Hoja de vida' : 'Nueva Hoja de vida'} size="lg">
        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Nombre completo *</label>
              <input className="input" value={form.fullName} onChange={e => set('fullName', e.target.value)} required />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Tipo documento *</label>
              <select className="input" value={form.documentType} onChange={e => set('documentType', e.target.value)}>
                <option value="CC">Cédula de Ciudadanía</option>
                <option value="CE">Cédula Extranjería</option>
                <option value="PASSPORT">Pasaporte</option>
                <option value="OTHER">Otro</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Número de documento *</label>
              <input className="input" value={form.documentNumber} onChange={e => set('documentNumber', e.target.value)} required />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Cargo al que aplica *</label>
              <input className="input" value={form.appliedPosition} onChange={e => set('appliedPosition', e.target.value)} required />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Fecha de recepción *</label>
              <input type="date" className="input" value={form.receptionDate} onChange={e => set('receptionDate', e.target.value)} required />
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
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Responsable de revisión</label>
              <select className="input" value={form.reviewerId} onChange={e => set('reviewerId', e.target.value)}>
                <option value="">Seleccionar...</option>
                {users.map(u => <option key={u.id} value={u.id}>{u.firstName} {u.lastName}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Estado *</label>
              <select className="input" value={form.status} onChange={e => set('status', e.target.value)}>
                <option value="PENDIENTE">Pendiente</option>
                <option value="EN_REVISION">En revisión</option>
                <option value="APROBADA">Aprobada</option>
                <option value="RECHAZADA">Rechazada</option>
                <option value="INCOMPLETA">Incompleta</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">Checklist de documentos</label>
            <div className="flex flex-wrap gap-2">
              {CHECKLIST.map(d => (
                <button type="button" key={d} onClick={() => toggle(d)}
                  className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                    checklist.includes(d)
                      ? 'bg-brand-500 text-white border-brand-500'
                      : 'bg-white dark:bg-dark-200 text-gray-600 dark:text-gray-300 border-gray-300 dark:border-dark-400 hover:border-brand-500'
                  }`}>
                  {d}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Observaciones</label>
            <textarea className="input" rows={2} value={form.observations} onChange={e => set('observations', e.target.value)} />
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
