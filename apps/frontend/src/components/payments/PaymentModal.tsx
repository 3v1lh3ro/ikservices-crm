import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import Modal from '../common/Modal';
import { paymentsService, CreatePaymentPayload } from '../../services/payments.service';
import { clientsService } from '../../services/clients.service';
import { processesService } from '../../services/processes.service';

interface Props {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
  clientId?: string;
  processId?: string;
}

export default function PaymentModal({ open, onClose, onCreated, clientId, processId }: Props) {
  const [saving, setSaving] = useState(false);
  const [clients, setClients] = useState<{ id: string; fullName: string }[]>([]);
  const [processes, setProcesses] = useState<{ id: string; name: string }[]>([]);
  const [form, setForm] = useState({
    concept: '',
    amount: '',
    dueDate: '',
    clientId: clientId || '',
    processId: processId || '',
    notes: '',
  });

  useEffect(() => {
    if (!open) return;
    if (!clientId) {
      clientsService.getAll(1, 100).then(r => setClients(r.data || [])).catch(() => {});
    }
  }, [open, clientId]);

  useEffect(() => {
    if (!form.clientId || processId) return;
    processesService.getByClient(form.clientId).then(setProcesses).catch(() => setProcesses([]));
  }, [form.clientId, processId]);

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload: CreatePaymentPayload = {
        concept: form.concept,
        amount: form.amount,
        dueDate: form.dueDate,
        clientId: form.clientId,
        ...(form.processId ? { processId: form.processId } : {}),
        ...(form.notes ? { notes: form.notes } : {}),
      };
      await paymentsService.create(payload);
      toast.success('Pago registrado');
      onCreated();
      onClose();
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? 'Error al registrar pago');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Nuevo pago / facturación" size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Concepto *</label>
          <input className="input" value={form.concept} onChange={e => set('concept', e.target.value)} required placeholder="Ej: Declaración de Renta PN 2025" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Monto (COP) *</label>
            <input type="number" step="0.01" min="0" className="input" value={form.amount} onChange={e => set('amount', e.target.value)} required placeholder="350000" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Fecha vencimiento *</label>
            <input type="date" className="input" value={form.dueDate} onChange={e => set('dueDate', e.target.value)} required />
          </div>
        </div>
        {!clientId && (
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Cliente *</label>
            <select className="input" value={form.clientId} onChange={e => set('clientId', e.target.value)} required>
              <option value="">Seleccionar cliente...</option>
              {clients.map(c => <option key={c.id} value={c.id}>{c.fullName}</option>)}
            </select>
          </div>
        )}
        {!processId && form.clientId && (
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Proceso asociado</label>
            <select className="input" value={form.processId} onChange={e => set('processId', e.target.value)}>
              <option value="">Sin proceso específico</option>
              {processes.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
        )}
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Notas</label>
          <textarea className="input" rows={2} value={form.notes} onChange={e => set('notes', e.target.value)} placeholder="Observaciones opcionales" />
        </div>
        <div className="flex justify-end gap-3 pt-2">
          <button type="button" className="btn-secondary" onClick={onClose}>Cancelar</button>
          <button type="submit" className="btn-primary disabled:opacity-50" disabled={saving}>
            {saving ? 'Guardando...' : 'Registrar'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
