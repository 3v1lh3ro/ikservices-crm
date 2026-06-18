import { useState, useEffect, useCallback } from 'react';
import { HiOutlinePlus, HiOutlinePencil, HiOutlineTrash } from 'react-icons/hi';
import Modal from '../../components/common/Modal';
import { accompanimentsService } from '../../services/accompaniments.service';
import { usersService } from '../../services/users.service';
import toast from 'react-hot-toast';
import { usePermissions } from '../../context/PermissionsContext';
import { useMasterPassword } from '../../context/MasterPasswordContext';

const TYPES: Array<[string, string]> = [
  ['AUDIENCIA', 'Audiencia'], ['REUNION', 'Reunión'], ['DILIGENCIA', 'Diligencia'],
  ['NEGOCIACION', 'Negociación'], ['PROCESO_JUDICIAL', 'Proceso judicial'],
];
const STATUS: Record<string, { label: string; cls: string }> = {
  PROGRAMADO: { label: 'Programado', cls: 'badge-blue' },
  REALIZADO: { label: 'Realizado', cls: 'badge-green' },
  CANCELADO: { label: 'Cancelado', cls: 'badge-red' },
};
const fmtDT = (d: any) => (d ? new Date(d).toLocaleString('es-CO', { dateStyle: 'short', timeStyle: 'short' }) : '—');
const EMPTY = {
  type: 'AUDIENCIA', datetime: '', modality: 'PRESENCIAL', place: '', accompaniedParty: '',
  relatedCase: '', responsibleLawyerId: '', status: 'PROGRAMADO', resultUrl: '', nextSteps: '', observations: '',
};

export default function AccompanimentsListPage() {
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
    try { const r = await accompanimentsService.getAll(); setItems(r.data || []); }
    catch { toast.error('Error al cargar acompañamientos'); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);
  useEffect(() => { if (open) usersService.getAssignable().then(setUsers).catch(() => {}); }, [open]);

  const openCreate = () => { setEditId(null); setForm({ ...EMPTY }); setOpen(true); };
  const openEdit = (c: any) => {
    setEditId(c.id);
    setForm({
      ...EMPTY, ...c,
      datetime: c.datetime ? String(c.datetime).slice(0, 16) : '',
      place: c.place || '', relatedCase: c.relatedCase || '', responsibleLawyerId: c.responsibleLawyerId || '',
      resultUrl: c.resultUrl || '', nextSteps: c.nextSteps || '', observations: c.observations || '',
    });
    setOpen(true);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.datetime) return toast.error('Ingresa fecha y hora');
    setSaving(true);
    try {
      const payload = {
        ...form,
        place: form.place || undefined, relatedCase: form.relatedCase || undefined,
        responsibleLawyerId: form.responsibleLawyerId || undefined, resultUrl: form.resultUrl || undefined,
        nextSteps: form.nextSteps || undefined, observations: form.observations || undefined,
      };
      if (editId) { await accompanimentsService.update(editId, payload); toast.success('Acompañamiento actualizado'); }
      else { await accompanimentsService.create(payload); toast.success('Acompañamiento creado'); }
      setOpen(false); load();
    } catch (err: any) { toast.error(err?.response?.data?.message ?? 'Error al guardar'); }
    finally { setSaving(false); }
  };

  const remove = async (c: any) => {
    if (!confirm(`¿Eliminar el acompañamiento #${c.accompanimentNumber ?? ''}?`)) return;
    const token = await requireMaster('delete_accompaniment', 'Eliminar acompañamiento');
    if (!token) return;
    try { await accompanimentsService.remove(c.id, token); setItems(p => p.filter(x => x.id !== c.id)); toast.success('Acompañamiento eliminado'); }
    catch (err: any) { toast.error(err?.response?.data?.message ?? 'Error al eliminar'); }
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Acompañamientos</h1>
          <p className="text-gray-500 dark:text-gray-400">{items.length} registro{items.length !== 1 ? 's' : ''}</p>
        </div>
        {can('acompanamientos', 'crear') && (
          <button onClick={openCreate} className="btn-primary flex items-center gap-2">
            <HiOutlinePlus className="h-5 w-5" /> Nuevo Acompañamiento
          </button>
        )}
      </div>

      <div className="card overflow-x-auto">
        {loading ? <p className="py-8 text-center text-gray-500">Cargando...</p>
          : items.length === 0 ? <p className="py-12 text-center text-gray-500">No hay acompañamientos registrados</p>
          : (
          <table className="w-full text-left">
            <thead><tr className="border-b border-gray-200 dark:border-dark-300">
              <th className="px-4 py-3 text-sm font-medium text-gray-500">N.º</th>
              <th className="px-4 py-3 text-sm font-medium text-gray-500">Tipo</th>
              <th className="px-4 py-3 text-sm font-medium text-gray-500">Fecha y hora</th>
              <th className="px-4 py-3 text-sm font-medium text-gray-500">Acompañado</th>
              <th className="px-4 py-3 text-sm font-medium text-gray-500">Abogado</th>
              <th className="px-4 py-3 text-sm font-medium text-gray-500">Estado</th>
              <th className="px-4 py-3 text-sm font-medium text-gray-500">Acciones</th>
            </tr></thead>
            <tbody>
              {items.map(c => (
                <tr key={c.id} className="border-b border-gray-100 dark:border-dark-300 hover:bg-gray-50 dark:hover:bg-dark-300">
                  <td className="px-4 py-3 text-sm font-medium text-gray-900 dark:text-white">#{c.accompanimentNumber ?? '—'}</td>
                  <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{TYPES.find(t => t[0] === c.type)?.[1] || c.type}</td>
                  <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{fmtDT(c.datetime)}</td>
                  <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{c.accompaniedParty}</td>
                  <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{c.responsibleLawyer ? `${c.responsibleLawyer.firstName} ${c.responsibleLawyer.lastName}` : '—'}</td>
                  <td className="px-4 py-3"><span className={STATUS[c.status]?.cls || 'badge-blue'}>{STATUS[c.status]?.label || c.status}</span></td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {can('acompanamientos', 'editar') && <button onClick={() => openEdit(c)} className="text-brand-500 hover:text-brand-600"><HiOutlinePencil className="h-5 w-5" /></button>}
                      {can('acompanamientos', 'eliminar') && <button onClick={() => remove(c)} className="text-red-400 hover:text-red-600"><HiOutlineTrash className="h-5 w-5" /></button>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={editId ? 'Editar Acompañamiento' : 'Nuevo Acompañamiento'} size="lg">
        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Tipo *</label>
              <select className="input" value={form.type} onChange={e => set('type', e.target.value)}>
                {TYPES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Fecha y hora *</label>
              <input type="datetime-local" className="input" value={form.datetime} onChange={e => set('datetime', e.target.value)} required />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Modalidad *</label>
              <select className="input" value={form.modality} onChange={e => set('modality', e.target.value)}>
                <option value="PRESENCIAL">Presencial</option>
                <option value="VIRTUAL">Virtual</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Lugar</label>
              <input className="input" value={form.place} onChange={e => set('place', e.target.value)} placeholder="Juzgado, oficina, enlace..." />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Área o persona acompañada *</label>
              <input className="input" value={form.accompaniedParty} onChange={e => set('accompaniedParty', e.target.value)} required />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Caso o asunto relacionado</label>
              <input className="input" value={form.relatedCase} onChange={e => set('relatedCase', e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Abogado responsable</label>
              <select className="input" value={form.responsibleLawyerId} onChange={e => set('responsibleLawyerId', e.target.value)}>
                <option value="">Seleccionar...</option>
                {users.map(u => <option key={u.id} value={u.id}>{u.firstName} {u.lastName}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Estado</label>
              <select className="input" value={form.status} onChange={e => set('status', e.target.value)}>
                <option value="PROGRAMADO">Programado</option>
                <option value="REALIZADO">Realizado</option>
                <option value="CANCELADO">Cancelado</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Resultado o acta (enlace)</label>
              <input className="input" value={form.resultUrl} onChange={e => set('resultUrl', e.target.value)} placeholder="URL o referencia" />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Próximos pasos</label>
              <textarea className="input" rows={2} value={form.nextSteps} onChange={e => set('nextSteps', e.target.value)} />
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
