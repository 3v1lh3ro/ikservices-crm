import { useState, useEffect, useCallback } from 'react';
import { HiOutlinePlus, HiOutlinePencil, HiOutlineTrash } from 'react-icons/hi';
import Modal from '../../components/common/Modal';
import { consultationsService } from '../../services/consultations.service';
import { usersService } from '../../services/users.service';
import toast from 'react-hot-toast';
import { usePermissions } from '../../context/PermissionsContext';
import { useMasterPassword } from '../../context/MasterPasswordContext';

const SUBJECTS: Array<[string, string]> = [
  ['LABORAL', 'Laboral'], ['CONTRACTUAL', 'Contractual'], ['CIVIL', 'Civil'],
  ['ADMINISTRATIVA', 'Administrativa'], ['COMERCIAL', 'Comercial'], ['OTRA', 'Otra'],
];
const STATUS: Record<string, { label: string; cls: string }> = {
  RECIBIDA: { label: 'Recibida', cls: 'badge-yellow' },
  EN_TRAMITE: { label: 'En trámite', cls: 'badge-blue' },
  RESUELTA: { label: 'Resuelta', cls: 'badge-green' },
};
const fmtDate = (d: any) => (d ? new Date(d).toLocaleDateString('es-CO') : '—');
const EMPTY = {
  requestDate: new Date().toISOString().split('T')[0], requester: '', subject: 'LABORAL',
  description: '', modality: 'ESCRITA', assignedLawyerId: '', status: 'RECIBIDA',
  responseDate: '', conceptUrl: '', observations: '',
};

export default function ConsultationsListPage() {
  const { can } = usePermissions();
  const { requireMaster } = useMasterPassword();
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [users, setUsers] = useState<{ id: string; firstName: string; lastName: string }[]>([]);
  const [form, setForm] = useState({ ...EMPTY });
  const [saving, setSaving] = useState(false);
  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  const load = useCallback(async () => {
    setLoading(true);
    try { const r = await consultationsService.getAll(); setItems(r.data || []); }
    catch { toast.error('Error al cargar asesorías'); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);
  useEffect(() => { if (open) usersService.getAssignable().then(setUsers).catch(() => {}); }, [open]);

  const openCreate = () => { setEditId(null); setForm({ ...EMPTY }); setOpen(true); };
  const openEdit = (c: any) => {
    setEditId(c.id);
    setForm({
      ...EMPTY, ...c,
      requestDate: c.requestDate ? String(c.requestDate).slice(0, 10) : '',
      responseDate: c.responseDate ? String(c.responseDate).slice(0, 10) : '',
      assignedLawyerId: c.assignedLawyerId || '',
      conceptUrl: c.conceptUrl || '', observations: c.observations || '',
    });
    setOpen(true);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        assignedLawyerId: form.assignedLawyerId || undefined,
        responseDate: form.responseDate || undefined,
        conceptUrl: form.conceptUrl || undefined,
        observations: form.observations || undefined,
      };
      if (editId) { await consultationsService.update(editId, payload); toast.success('Asesoría actualizada'); }
      else { await consultationsService.create(payload); toast.success('Asesoría creada'); }
      setOpen(false); load();
    } catch (err: any) { toast.error(err?.response?.data?.message ?? 'Error al guardar'); }
    finally { setSaving(false); }
  };

  const remove = async (c: any) => {
    if (!confirm(`¿Eliminar la asesoría #${c.consultationNumber ?? ''}?`)) return;
    const token = await requireMaster('delete_consultation', 'Eliminar asesoría');
    if (!token) return;
    try { await consultationsService.remove(c.id, token); setItems(p => p.filter(x => x.id !== c.id)); toast.success('Asesoría eliminada'); }
    catch (err: any) { toast.error(err?.response?.data?.message ?? 'Error al eliminar'); }
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Asesorías Jurídicas</h1>
          <p className="text-gray-500 dark:text-gray-400">{items.length} asesoría{items.length !== 1 ? 's' : ''}</p>
        </div>
        {can('asesorias', 'crear') && (
          <button onClick={openCreate} className="btn-primary flex items-center gap-2">
            <HiOutlinePlus className="h-5 w-5" /> Nueva Asesoría
          </button>
        )}
      </div>

      <div className="card overflow-x-auto">
        {loading ? <p className="py-8 text-center text-gray-500">Cargando...</p>
          : items.length === 0 ? <p className="py-12 text-center text-gray-500">No hay asesorías registradas</p>
          : (
          <table className="w-full text-left">
            <thead><tr className="border-b border-gray-200 dark:border-dark-300">
              <th className="px-4 py-3 text-sm font-medium text-gray-500">N.º</th>
              <th className="px-4 py-3 text-sm font-medium text-gray-500">Fecha</th>
              <th className="px-4 py-3 text-sm font-medium text-gray-500">Solicitante</th>
              <th className="px-4 py-3 text-sm font-medium text-gray-500">Materia</th>
              <th className="px-4 py-3 text-sm font-medium text-gray-500">Abogado</th>
              <th className="px-4 py-3 text-sm font-medium text-gray-500">Estado</th>
              <th className="px-4 py-3 text-sm font-medium text-gray-500">Acciones</th>
            </tr></thead>
            <tbody>
              {items.map(c => (
                <tr key={c.id} className="border-b border-gray-100 dark:border-dark-300 hover:bg-gray-50 dark:hover:bg-dark-300">
                  <td className="px-4 py-3 text-sm font-medium text-gray-900 dark:text-white">#{c.consultationNumber ?? '—'}</td>
                  <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{fmtDate(c.requestDate)}</td>
                  <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{c.requester}</td>
                  <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{SUBJECTS.find(s => s[0] === c.subject)?.[1] || c.subject}</td>
                  <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{c.assignedLawyer ? `${c.assignedLawyer.firstName} ${c.assignedLawyer.lastName}` : '—'}</td>
                  <td className="px-4 py-3"><span className={STATUS[c.status]?.cls || 'badge-yellow'}>{STATUS[c.status]?.label || c.status}</span></td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {can('asesorias', 'editar') && <button onClick={() => openEdit(c)} className="text-brand-500 hover:text-brand-600"><HiOutlinePencil className="h-5 w-5" /></button>}
                      {can('asesorias', 'eliminar') && <button onClick={() => remove(c)} className="text-red-400 hover:text-red-600"><HiOutlineTrash className="h-5 w-5" /></button>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={editId ? 'Editar Asesoría' : 'Nueva Asesoría'} size="lg">
        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Fecha de solicitud *</label>
              <input type="date" className="input" value={form.requestDate} onChange={e => set('requestDate', e.target.value)} required />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Solicitante / área *</label>
              <input className="input" value={form.requester} onChange={e => set('requester', e.target.value)} required />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Materia *</label>
              <select className="input" value={form.subject} onChange={e => set('subject', e.target.value)}>
                {SUBJECTS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Modalidad *</label>
              <select className="input" value={form.modality} onChange={e => set('modality', e.target.value)}>
                <option value="ESCRITA">Escrita</option>
                <option value="VERBAL">Verbal</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Descripción de la consulta *</label>
              <textarea className="input" rows={3} value={form.description} onChange={e => set('description', e.target.value)} required />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Abogado asignado</label>
              <select className="input" value={form.assignedLawyerId} onChange={e => set('assignedLawyerId', e.target.value)}>
                <option value="">Seleccionar...</option>
                {users.map(u => <option key={u.id} value={u.id}>{u.firstName} {u.lastName}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Estado</label>
              <select className="input" value={form.status} onChange={e => set('status', e.target.value)}>
                <option value="RECIBIDA">Recibida</option>
                <option value="EN_TRAMITE">En trámite</option>
                <option value="RESUELTA">Resuelta</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Fecha de respuesta</label>
              <input type="date" className="input" value={form.responseDate} onChange={e => set('responseDate', e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Concepto (enlace)</label>
              <input className="input" value={form.conceptUrl} onChange={e => set('conceptUrl', e.target.value)} placeholder="URL o referencia" />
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
