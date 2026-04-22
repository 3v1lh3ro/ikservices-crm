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

export default function ActivityModal({ open, onClose, onCreated, clientId }: Props) {
  const [saving, setSaving] = useState(false);
  const [users, setUsers] = useState<{ id: string; firstName: string; lastName: string }[]>([]);
  const [form, setForm] = useState({
    name: '',
    area: 'MINTIC',
    assignedToId: '',
    startDate: new Date().toISOString().split('T')[0],
    dueDate: '',
  });

  useEffect(() => {
    if (open) {
      usersService.getAll().then(setUsers).catch(() => {});
    }
  }, [open]);

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.assignedToId) return toast.error('Selecciona un responsable');
    if (!form.dueDate) return toast.error('Ingresa la fecha limite');
    setSaving(true);
    try {
      await api.post('/activities', {
        ...form,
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
            <select className="input" value={form.area} onChange={e => set('area', e.target.value)}>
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
