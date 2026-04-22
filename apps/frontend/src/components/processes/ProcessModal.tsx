import { useState, useEffect } from 'react';
import { HiOutlinePlus, HiOutlineTrash } from 'react-icons/hi';
import Modal from '../common/Modal';
import { processesService } from '../../services/processes.service';
import { usersService } from '../../services/users.service';
import { clientsService } from '../../services/clients.service';
import toast from 'react-hot-toast';

const AREA_TYPES: Record<string, { value: string; label: string }[]> = {
  MINTIC: [
    { value: 'TIC_REGISTRATION', label: 'Registro TIC' },
    { value: 'USER_CREATION_SER', label: 'Creacion usuario SER' },
    { value: 'USER_CREATION_HECAA', label: 'Creacion usuario HECAA' },
    { value: 'USER_CREATION_CRC', label: 'Creacion usuario CRC' },
    { value: 'SER_QUARTERLY', label: 'Presentacion SER Trimestral' },
    { value: 'HECAA_QUARTERLY', label: 'Presentacion HECAA Trimestral' },
    { value: 'CRC_SEMIANNUAL', label: 'Presentacion CRC Semestral' },
    { value: 'PERIOD_CORRECTION', label: 'Correccion de periodos' },
    { value: 'AUDIT', label: 'Auditoria MinTIC / ANE' },
    { value: 'EXEMPTION', label: 'Exoneracion' },
    { value: 'ADMINISTRATIVE_RESPONSE', label: 'Respuesta actos administrativos' },
    { value: 'CUN_IMPLEMENTATION', label: 'Implementacion CUN' },
    { value: 'COVERAGE_MAP', label: 'Mapa de cobertura' },
    { value: 'REGULATORY_WEBSITE', label: 'Pagina web normativa' },
  ],
  ACCOUNTING: [
    { value: 'ELECTRONIC_INVOICING', label: 'Facturacion electronica' },
    { value: 'ELECTRONIC_PAYROLL', label: 'Nomina electronica' },
    { value: 'WITHHOLDING_TAX', label: 'Declaracion Rete Fuente' },
    { value: 'ICA_DECLARATION', label: 'Declaracion ICA' },
    { value: 'VAT_DECLARATION', label: 'Declaracion IVA' },
    { value: 'INCOME_TAX', label: 'Declaracion de Renta' },
    { value: 'EXOGENOUS_INFO', label: 'Informacion Exogena' },
    { value: 'FINANCIAL_STATEMENTS', label: 'Estados financieros' },
    { value: 'RECONCILIATIONS', label: 'Conciliaciones' },
    { value: 'ACCOUNTING_AUDIT', label: 'Auditoria contable' },
  ],
  LEGAL: [
    { value: 'CONTRACT_DRAFTING', label: 'Elaboracion de contratos' },
    { value: 'STATUTE_REVIEW', label: 'Revision de estatutos' },
    { value: 'MINUTES', label: 'Actas (asamblea / junta)' },
    { value: 'REQUIREMENT_SUPPORT', label: 'Acompanamiento requerimientos' },
    { value: 'PQRS', label: 'PQRS / Derecho de peticion' },
    { value: 'COMPANY_LIQUIDATION', label: 'Liquidacion de empresa' },
  ],
  COMMERCIAL: [
    { value: 'QUOTE', label: 'Cotizacion' },
    { value: 'PROPOSAL', label: 'Propuesta' },
    { value: 'NEGOTIATION', label: 'Negociacion' },
    { value: 'COMMERCIAL_CLOSE', label: 'Cierre comercial' },
    { value: 'SERVICE_ACTIVATION', label: 'Activacion de servicio' },
  ],
  TECHNICAL: [
    { value: 'COVERAGE_MAP', label: 'Mapa de cobertura' },
    { value: 'REGULATORY_WEBSITE', label: 'Pagina web normativa' },
  ],
};

const DEFAULT_STAGES: Record<string, string[]> = {
  MINTIC: ['Documentos', 'Diligenciamiento', 'Revision', 'Soporte', 'Entrega'],
  ACCOUNTING: ['Recepcion', 'Conciliacion', 'Declaracion', 'Soporte', 'Entrega'],
  LEGAL: ['Revision', 'Redaccion', 'Aprobacion', 'Entrega'],
  COMMERCIAL: ['Prospeccion', 'Propuesta', 'Negociacion', 'Cierre', 'Activacion'],
  TECHNICAL: ['Solicitud', 'Diseno', 'Revision', 'Publicacion', 'Entrega'],
};

interface Props {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
  clientId?: string;
}

export default function ProcessModal({ open, onClose, onCreated, clientId }: Props) {
  const [saving, setSaving] = useState(false);
  const [users, setUsers] = useState<{ id: string; firstName: string; lastName: string }[]>([]);
  const [clients, setClients] = useState<{ id: string; fullName: string }[]>([]);
  const [form, setForm] = useState({
    name: '',
    area: 'MINTIC',
    processType: '',
    clientId: clientId || '',
    assignedToId: '',
    startDate: new Date().toISOString().split('T')[0],
    dueDate: '',
    priority: 'MEDIUM',
  });
  const [stages, setStages] = useState<string[]>(DEFAULT_STAGES['MINTIC']);

  useEffect(() => {
    if (open) {
      usersService.getAll().then(setUsers).catch(() => {});
      if (!clientId) {
        clientsService.getAll(1, 100).then(r => setClients(r.data || [])).catch(() => {});
      }
    }
  }, [open, clientId]);

  const handleAreaChange = (area: string) => {
    setForm(f => ({ ...f, area, processType: '' }));
    setStages(DEFAULT_STAGES[area] || []);
  };

  const addStage = () => setStages(s => [...s, '']);
  const removeStage = (i: number) => setStages(s => s.filter((_, idx) => idx !== i));
  const updateStage = (i: number, val: string) =>
    setStages(s => s.map((v, idx) => (idx === i ? val : v)));

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.assignedToId) return toast.error('Selecciona un responsable');
    if (!form.dueDate) return toast.error('Ingresa la fecha limite');
    setSaving(true);
    try {
      await processesService.create({
        ...form,
        stages: stages.filter(s => s.trim()).map((name, order) => ({ name, order: order + 1 })),
      });
      toast.success('Proceso creado');
      onCreated();
      onClose();
    } catch {
      toast.error('Error al crear proceso');
    } finally {
      setSaving(false);
    }
  };

  const areaTypes = AREA_TYPES[form.area] || [];

  return (
    <Modal open={open} onClose={onClose} title="Nuevo Proceso" size="lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {/* Nombre */}
          <div className="sm:col-span-2">
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Nombre del proceso *
            </label>
            <input
              className="input"
              value={form.name}
              onChange={e => set('name', e.target.value)}
              placeholder="Ej: Registro TIC - Redes del Sur"
              required
            />
          </div>

          {/* Area */}
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Area *</label>
            <select className="input" value={form.area} onChange={e => handleAreaChange(e.target.value)}>
              <option value="MINTIC">MinTIC</option>
              <option value="ACCOUNTING">Contable</option>
              <option value="LEGAL">Juridico</option>
              <option value="COMMERCIAL">Comercial</option>
              <option value="TECHNICAL">Tecnico</option>
            </select>
          </div>

          {/* Tipo */}
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Tipo de proceso *
            </label>
            <select
              className="input"
              value={form.processType}
              onChange={e => set('processType', e.target.value)}
              required
            >
              <option value="">Seleccionar...</option>
              {areaTypes.map(t => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </div>

          {/* Cliente (solo si no viene fijo) */}
          {!clientId && (
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Cliente *</label>
              <select
                className="input"
                value={form.clientId}
                onChange={e => set('clientId', e.target.value)}
                required
              >
                <option value="">Seleccionar cliente...</option>
                {clients.map(c => (
                  <option key={c.id} value={c.id}>{c.fullName}</option>
                ))}
              </select>
            </div>
          )}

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
              <option value="">Seleccionar responsable...</option>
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

          {/* Prioridad */}
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Prioridad</label>
            <select className="input" value={form.priority} onChange={e => set('priority', e.target.value)}>
              <option value="LOW">Baja</option>
              <option value="MEDIUM">Media</option>
              <option value="HIGH">Alta</option>
              <option value="URGENT">Urgente</option>
            </select>
          </div>
        </div>

        {/* Etapas */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
              Etapas del proceso
            </label>
            <button type="button" onClick={addStage} className="flex items-center gap-1 text-xs text-brand-500 hover:text-brand-600">
              <HiOutlinePlus className="h-4 w-4" /> Agregar etapa
            </button>
          </div>
          <div className="space-y-2">
            {stages.map((stage, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-medium text-brand-600 dark:bg-brand-900/30 dark:text-brand-400">
                  {i + 1}
                </span>
                <input
                  className="input flex-1 py-1.5 text-sm"
                  value={stage}
                  onChange={e => updateStage(i, e.target.value)}
                  placeholder={`Etapa ${i + 1}`}
                />
                {stages.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeStage(i)}
                    className="text-red-400 hover:text-red-600"
                  >
                    <HiOutlineTrash className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary">
            Cancelar
          </button>
          <button type="submit" disabled={saving} className="btn-primary disabled:opacity-50">
            {saving ? 'Guardando...' : 'Crear Proceso'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
