import { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import { contractsService } from '../../services/contracts.service';
import { clientsService } from '../../services/clients.service';
import { usersService } from '../../services/users.service';
import toast from 'react-hot-toast';

interface Props {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  contract?: any | null;
}

const CONTRACT_TYPES: Array<[string, string]> = [
  ['LABORAL_FIJO', 'Laboral término fijo'],
  ['LABORAL_INDEFINIDO', 'Laboral indefinido'],
  ['OBRA_LABOR', 'Obra o labor'],
  ['PRESTACION_SERVICIOS', 'Prestación de servicios'],
  ['MINISTERIO', 'Ministerio'],
  ['CONTABLE', 'Contable'],
];

const CONTRACT_STATUS: Array<[string, string]> = [
  ['EN_ELABORACION', 'En elaboración'],
  ['EN_REVISION', 'En revisión'],
  ['APROBADO', 'Aprobado'],
  ['FIRMADO_VIGENTE', 'Firmado / Vigente'],
  ['POR_VENCER', 'Por vencer'],
  ['VENCIDO_TERMINADO', 'Vencido / Terminado'],
  ['RENOVADO', 'Renovado'],
];

const EMPTY = {
  contractType: 'PRESTACION_SERVICIOS',
  object: '',
  contractingParty: '',
  clientId: '',
  contractorName: '',
  contractorDocument: '',
  position: '',
  value: '',
  startDate: '',
  endDate: '',
  status: 'EN_ELABORACION',
  legalResponsibleId: '',
  reviewDate: '',
  signedDocumentUrl: '',
  alertEnabled: false,
  alertDays: '',
  amendments: '',
  observations: '',
};

type ContractForm = typeof EMPTY;

export default function ContractModal({ open, onClose, onSaved, contract }: Props) {
  const isEdit = !!contract;
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<ContractForm>(EMPTY);
  const [clients, setClients] = useState<{ id: string; fullName: string }[]>([]);
  const [users, setUsers] = useState<{ id: string; firstName: string; lastName: string }[]>([]);

  useEffect(() => {
    if (!open) return;
    clientsService.getAll(1, 200).then(r => setClients(r.data || [])).catch(() => {});
    usersService.getAssignable().then(setUsers).catch(() => {});
    if (contract) {
      const f: any = { ...EMPTY };
      for (const k of Object.keys(EMPTY)) if (contract[k] !== undefined && contract[k] !== null) f[k] = contract[k];
      f.startDate = contract.startDate ? String(contract.startDate).slice(0, 10) : '';
      f.endDate = contract.endDate ? String(contract.endDate).slice(0, 10) : '';
      f.reviewDate = contract.reviewDate ? String(contract.reviewDate).slice(0, 10) : '';
      f.value = contract.value != null ? String(contract.value) : '';
      f.alertDays = contract.alertDays != null ? String(contract.alertDays) : '';
      setForm(f);
    } else {
      setForm(EMPTY);
    }
  }, [open, contract]);

  const set = (k: keyof ContractForm, v: string | boolean) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.startDate || !form.endDate) return toast.error('Ingresa fecha de inicio y finalización');
    setSaving(true);
    try {
      const payload: Record<string, unknown> = {
        ...form,
        clientId: form.clientId || undefined,
        legalResponsibleId: form.legalResponsibleId || undefined,
        value: form.value ? form.value : undefined,
        alertDays: form.alertDays ? Number(form.alertDays) : undefined,
        reviewDate: form.reviewDate || undefined,
        position: form.position || undefined,
        signedDocumentUrl: form.signedDocumentUrl || undefined,
        amendments: form.amendments || undefined,
        observations: form.observations || undefined,
      };
      if (isEdit) {
        await contractsService.update(contract.id, payload);
        toast.success('Contrato actualizado');
      } else {
        await contractsService.create(payload);
        toast.success('Contrato creado');
      }
      onSaved();
      onClose();
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? 'Error al guardar el contrato');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={isEdit ? 'Editar Contrato' : 'Nuevo Contrato'} size="xl">
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Datos del contrato */}
        <div>
          <h4 className="mb-3 text-sm font-semibold uppercase text-gray-500 dark:text-gray-400">Datos del Contrato</h4>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Tipo de contrato *</label>
              <select className="input" value={form.contractType} onChange={e => set('contractType', e.target.value)}>
                {CONTRACT_TYPES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Estado *</label>
              <select className="input" value={form.status} onChange={e => set('status', e.target.value)}>
                {CONTRACT_STATUS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Objeto del contrato *</label>
              <textarea className="input" rows={2} value={form.object} onChange={e => set('object', e.target.value)} required />
            </div>
          </div>
        </div>

        {/* Partes */}
        <div>
          <h4 className="mb-3 text-sm font-semibold uppercase text-gray-500 dark:text-gray-400">Partes</h4>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Contratante *</label>
              <input className="input" value={form.contractingParty} onChange={e => set('contractingParty', e.target.value)} required placeholder="Nombre / razón social" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Vincular a cliente (opcional)</label>
              <select className="input" value={form.clientId} onChange={e => set('clientId', e.target.value)}>
                <option value="">Sin vincular</option>
                {clients.map(c => <option key={c.id} value={c.id}>{c.fullName}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Contratista o empleado *</label>
              <input className="input" value={form.contractorName} onChange={e => set('contractorName', e.target.value)} required />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Documento del contratista *</label>
              <input className="input" value={form.contractorDocument} onChange={e => set('contractorDocument', e.target.value)} required />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Cargo (solo laborales)</label>
              <input className="input" value={form.position} onChange={e => set('position', e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Valor / honorarios</label>
              <input type="number" className="input" value={form.value} onChange={e => set('value', e.target.value)} placeholder="2500000" />
            </div>
          </div>
        </div>

        {/* Vigencia */}
        <div>
          <h4 className="mb-3 text-sm font-semibold uppercase text-gray-500 dark:text-gray-400">Vigencia y Responsable</h4>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Fecha de inicio *</label>
              <input type="date" className="input" value={form.startDate} onChange={e => set('startDate', e.target.value)} required />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Fecha de finalización *</label>
              <input type="date" className="input" value={form.endDate} onChange={e => set('endDate', e.target.value)} required />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Responsable jurídico</label>
              <select className="input" value={form.legalResponsibleId} onChange={e => set('legalResponsibleId', e.target.value)}>
                <option value="">Seleccionar...</option>
                {users.map(u => <option key={u.id} value={u.id}>{u.firstName} {u.lastName}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Fecha de revisión</label>
              <input type="date" className="input" value={form.reviewDate} onChange={e => set('reviewDate', e.target.value)} />
            </div>
            <div className="flex items-end gap-2">
              <input id="alertEnabled" type="checkbox" className="h-4 w-4 accent-brand-500" checked={form.alertEnabled} onChange={e => set('alertEnabled', e.target.checked)} />
              <label htmlFor="alertEnabled" className="text-sm font-medium text-gray-700 dark:text-gray-300">Alerta de vencimiento</label>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Días de anticipación</label>
              <input type="number" className="input" value={form.alertDays} onChange={e => set('alertDays', e.target.value)} placeholder="30" disabled={!form.alertEnabled} />
            </div>
          </div>
        </div>

        {/* Documentos y notas */}
        <div>
          <h4 className="mb-3 text-sm font-semibold uppercase text-gray-500 dark:text-gray-400">Documentos y Observaciones</h4>
          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Documento firmado (enlace / referencia)</label>
              <input className="input" value={form.signedDocumentUrl} onChange={e => set('signedDocumentUrl', e.target.value)} placeholder="URL o referencia del PDF firmado" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Prórrogas u otrosí</label>
              <textarea className="input" rows={2} value={form.amendments} onChange={e => set('amendments', e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Observaciones</label>
              <textarea className="input" rows={2} value={form.observations} onChange={e => set('observations', e.target.value)} />
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary">Cancelar</button>
          <button type="submit" disabled={saving} className="btn-primary disabled:opacity-50">
            {saving ? 'Guardando...' : isEdit ? 'Guardar cambios' : 'Crear Contrato'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
