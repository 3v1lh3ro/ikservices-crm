import { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import { usersService } from '../../services/users.service';
import api from '../../services/api';
import toast from 'react-hot-toast';

interface Props {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
  clientId?: string;
}

// Fechas máximas de entrega del reporte trimestral MinTIC
// (Resolución 175 de 2021, Anexo 2 — Sección B "Fechas de entrega")
const QUARTER_LABELS: Record<string, string> = {
  '1T': '1T (ene–mar) · vence 30 abr',
  '2T': '2T (abr–jun) · vence 31 jul',
  '3T': '3T (jul–sep) · vence 31 oct',
  '4T': '4T (oct–dic) · vence 31 ene (año sig.)',
};

function quarterDueDate(quarter: string, baseYear: number): string {
  switch (quarter) {
    case '1T': return `${baseYear}-04-30`;
    case '2T': return `${baseYear}-07-31`;
    case '3T': return `${baseYear}-10-31`;
    case '4T': return `${baseYear + 1}-01-31`;
    default: return '';
  }
}

export default function ActivityModal({ open, onClose, onCreated, clientId }: Props) {
  const [saving, setSaving] = useState(false);
  const [users, setUsers] = useState<{ id: string; firstName: string; lastName: string }[]>([]);
  const [form, setForm] = useState({
    name: '',
    area: 'MINTIC',
    assignedToId: '',
    startDate: new Date().toISOString().split('T')[0],
    dueDate: '',
    reportingQuarter: '',
  });

  useEffect(() => {
    if (open) {
      usersService.getAssignable().then(setUsers).catch(() => {});
    }
  }, [open]);

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  // Al cambiar de área, si deja de ser MinTIC se limpia el trimestre
  const setArea = (v: string) =>
    setForm(f => ({ ...f, area: v, reportingQuarter: v === 'MINTIC' ? f.reportingQuarter : '' }));

  // Al elegir trimestre, autocompletar la fecha límite oficial
  const setQuarter = (q: string) =>
    setForm(f => {
      const baseYear = f.startDate ? new Date(f.startDate).getFullYear() : new Date().getFullYear();
      return { ...f, reportingQuarter: q, dueDate: q ? quarterDueDate(q, baseYear) : f.dueDate };
    });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.assignedToId) return toast.error('Selecciona un responsable');
    if (!form.dueDate) return toast.error('Ingresa la fecha limite');
    setSaving(true);
    try {
      await api.post('/activities', {
        ...form,
        reportingQuarter: form.area === 'MINTIC' && form.reportingQuarter ? form.reportingQuarter : undefined,
        clientId: clientId || undefined,
      });
      toast.success('Actividad creada');
      onCreated();
      onClose();
    } catch {
      toast.error('Error al crear actividad');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Nueva Actividad" size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Nombre */}
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
            Nombre de la actividad *
          </label>
          <input
            className="input"
            value={form.name}
            onChange={e => set('name', e.target.value)}
            placeholder="Ej: Preparar presentacion SER"
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          {/* Area */}
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Area *</label>
            <select className="input" value={form.area} onChange={e => setArea(e.target.value)}>
              <option value="MINTIC">MinTIC</option>
              <option value="ACCOUNTING">Contable</option>
              <option value="LEGAL">Juridico</option>
              <option value="COMMERCIAL">Comercial</option>
              <option value="TECHNICAL">Tecnico</option>
            </select>
          </div>

          {/* Responsable */}
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Responsable *
            </label>
            <select
              className="input"
              value={form.assignedToId}
              onChange={e => set('assignedToId', e.target.value)}
              required
            >
              <option value="">Seleccionar...</option>
              {users.map(u => (
                <option key={u.id} value={u.id}>{u.firstName} {u.lastName}</option>
              ))}
            </select>
          </div>

          {/* Trimestre de presentación (solo MinTIC) */}
          {form.area === 'MINTIC' && (
            <div className="col-span-2">
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Trimestre de presentación MinTIC
              </label>
              <select className="input" value={form.reportingQuarter} onChange={e => setQuarter(e.target.value)}>
                <option value="">Sin trimestre</option>
                {Object.entries(QUARTER_LABELS).map(([v, l]) => (
                  <option key={v} value={v}>{l}</option>
                ))}
              </select>
              {form.reportingQuarter && (
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  Fecha límite oficial autocompletada. Puedes ajustarla manualmente abajo si lo necesitas.
                </p>
              )}
            </div>
          )}

          {/* Fecha inicio */}
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Fecha inicio *
            </label>
            <input
              type="date"
              className="input"
              value={form.startDate}
              onChange={e => set('startDate', e.target.value)}
              required
            />
          </div>

          {/* Fecha limite */}
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Fecha limite *
            </label>
            <input
              type="date"
              className="input"
              value={form.dueDate}
              onChange={e => set('dueDate', e.target.value)}
              required
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary">Cancelar</button>
          <button type="submit" disabled={saving} className="btn-primary disabled:opacity-50">
            {saving ? 'Guardando...' : 'Crear Actividad'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
