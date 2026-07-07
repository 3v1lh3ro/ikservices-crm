import { useState, useEffect } from 'react';
import { HiOutlinePlus, HiOutlineTrash } from 'react-icons/hi';
import Modal from '../common/Modal';
import { processesService } from '../../services/processes.service';
import { usersService } from '../../services/users.service';
import { clientsService } from '../../services/clients.service';
import toast from 'react-hot-toast';

const AREA_TYPES: Record<string, Array<[string, string]>> = {
  MINTIC: [
    ['TIC_REGISTRATION', 'Registro TIC'],
    ['USER_CREATION_SER', 'Creación usuario SER'],
    ['USER_CREATION_HECAA', 'Creación usuario HECAA'],
    ['USER_CREATION_CRC', 'Creación usuario CRC'],
    ['SER_QUARTERLY', 'Presentación SER Trimestral'],
    ['HECAA_QUARTERLY', 'Presentación HECAA Trimestral'],
    ['CRC_SEMIANNUAL', 'Presentación CRC Semestral'],
    ['PERIOD_CORRECTION', 'Corrección de periodos atrasados'],
    ['AUDIT', 'Auditoría MinTIC / ANE'],
    ['EXEMPTION', 'Exoneración'],
    ['ADMINISTRATIVE_RESPONSE', 'Respuesta actos administrativos'],
    ['CUN_IMPLEMENTATION', 'Implementación CUN'],
    ['COVERAGE_MAP', 'Mapa de cobertura'],
    ['REGULATORY_WEBSITE', 'Página web normativa'],
    ['ISP_LICENSE_REQUEST', 'Solicitud habilitación ISP'],
    ['LICENSE_UPDATE', 'Actualización de licencia'],
    ['INDICATORS_REPORT', 'Reporte de indicadores'],
    ['MINISTRY_ANNUAL_CONTRACT', 'Contrato Año Ministerio'],
    ['MINISTRY_MONTHLY_CONTRACT', 'Contrato Mensual Ministerio'],
    ['MINISTRY_QUARTERLY_REPORT', 'Presentación Trimestral Ministerio'],
  ],
  ACCOUNTING: [
    ['INCOME_TAX', 'Declaración de Renta'],
    ['VAT_DECLARATION', 'Declaración IVA'],
    ['WITHHOLDING_TAX', 'Declaración Retefuente'],
    ['EXOGENOUS_INFO', 'Información Exógena DIAN'],
    ['ELECTRONIC_PAYROLL', 'Nómina electrónica'],
    ['FINANCIAL_STATEMENTS', 'Estados financieros'],
    ['ICA_DECLARATION', 'Declaración ICA'],
    ['ELECTRONIC_INVOICING', 'Facturación electrónica'],
    ['RECONCILIATIONS', 'Conciliaciones'],
    ['ACCOUNTING_AUDIT', 'Auditoría contable'],
    ['COMPANY_LIQUIDATION_ACC', 'Liquidación de empresa'],
    ['COMPANY_CONSTITUTION', 'Constitución de empresa'],
    ['MONTHLY_ACCOUNTING', 'Contabilidad mensual / outsourcing'],
    ['PAYROLL_PREPARATION', 'Elaboración de nómina'],
    ['TAX_ADVISORY', 'Asesoría tributaria puntual'],
  ],
  LEGAL: [
    ['CONTRACT_DRAFTING', 'Contratos comerciales y de servicios'],
    ['PQRS', 'PQR (Peticiones, Quejas y Reclamos)'],
    ['REQUIREMENT_SUPPORT', 'Respuesta requerimientos MinTIC'],
    ['TUTELA', 'Tutelas'],
    ['RIGHT_OF_PETITION', 'Derechos de petición'],
    ['CORPORATE_CONSTITUTION', 'Constitución societaria (SAS, LTDA, SA)'],
    ['LEASE_CONTRACT_REVIEW', 'Revisión contratos de arrendamiento'],
    ['INTELLECTUAL_PROPERTY', 'Propiedad intelectual y marcas'],
    ['STATUTE_REVIEW', 'Revisión de estatutos'],
    ['MINUTES', 'Actas (asamblea / junta)'],
    ['COMPANY_LIQUIDATION', 'Liquidación de empresa'],
  ],
  COMMERCIAL: [
    ['INTERNET_CAPACITY_SALE', 'Venta de capacidad de internet'],
    ['NEGOTIATION', 'Negociaciones'],
    ['ALLIANCES', 'Alianzas'],
    ['PROPOSAL', 'Propuesta comercial'],
    ['LEAD_TRACKING', 'Seguimiento de lead'],
    ['CONTRACT_RENEWAL', 'Renovación de contrato'],
    ['COMMERCIAL_CLOSE', 'Cierre de venta'],
    ['QUOTE', 'Cotización'],
    ['SERVICE_ACTIVATION', 'Activación de servicio'],
  ],
  TECHNICAL: [
    ['SOFTWARE_IMPLEMENTATION', 'Implementación de software'],
    ['REMOTE_SUPPORT', 'Soporte técnico remoto'],
    ['SYSTEMS_AUDIT', 'Auditoría de sistemas'],
    ['DATA_MIGRATION', 'Migración de datos'],
    ['INFRASTRUCTURE_CONFIG', 'Configuración de infraestructura'],
  ],
  SST: [],
  MARKETING: [],
  OPERATIONS: [],
};

const AREAS: Array<[string, string]> = [
  ['MINTIC', 'MinTIC'],
  ['ACCOUNTING', 'Contable'],
  ['LEGAL', 'Jurídico'],
  ['SST', 'SST'],
  ['COMMERCIAL', 'Comercial'],
  ['TECHNICAL', 'Técnico'],
  ['MARKETING', 'Marketing'],
  ['OPERATIONS', 'Operaciones'],
];

const STATUSES: Array<[string, string]> = [
  ['DIAGNOSTIC', 'Diagnóstico'],
  ['PROPOSAL_SENT', 'Propuesta enviada'],
  ['APPROVED', 'Aprobado'],
  ['REJECTED', 'Rechazado'],
  ['IN_EXECUTION', 'En ejecución'],
  ['COMPLETED', 'Finalizado'],
  ['SUSPENDED', 'Suspendido'],
];

// Opciones especiales (no-usuario) para los selects de responsables.
// El value se prefija con "special:" para distinguirlo de un UUID de usuario.
const SPECIAL_ASSIGNEES: Array<[string, string]> = [
  ['special:IKS', 'IKS (empresa)'],
  ['special:AREA_MINTIC', 'Área MinTIC'],
  ['special:AREA_ACCOUNTING', 'Área Contable'],
  ['special:AREA_LEGAL', 'Área Jurídica'],
  ['special:AREA_SST', 'Área SST'],
  ['special:AREA_COMMERCIAL', 'Área Comercial'],
];
const SPECIAL_LABELS: Record<string, string> = Object.fromEntries(
  SPECIAL_ASSIGNEES.map(([v, l]) => [v, l.replace(' (empresa)', '')]),
);
// Dado el value del select, devuelve {id} si es usuario o {label} si es opción especial.
function resolveAssignee(val: string): { id?: string; label?: string } {
  if (!val) return {};
  if (val.startsWith('special:')) return { label: SPECIAL_LABELS[val] || val.slice(8) };
  return { id: val };
}

const DEFAULT_STAGES: Record<string, string[]> = {
  MINTIC: ['Documentos', 'Diligenciamiento', 'Revisión', 'Soporte', 'Entrega'],
  ACCOUNTING: ['Recepción', 'Conciliación', 'Declaración', 'Soporte', 'Entrega'],
  LEGAL: ['Revisión', 'Redacción', 'Aprobación', 'Entrega'],
  SST: ['Diagnóstico', 'Planeación', 'Implementación', 'Seguimiento', 'Entrega'],
  COMMERCIAL: ['Prospección', 'Propuesta', 'Negociación', 'Cierre', 'Activación'],
  TECHNICAL: ['Solicitud', 'Diseño', 'Revisión', 'Publicación', 'Entrega'],
  MARKETING: ['Briefing', 'Plan', 'Ejecución', 'Medición'],
  OPERATIONS: ['Planeación', 'Ejecución', 'Control', 'Entrega'],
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
    status: 'DIAGNOSTIC',
    negotiationValue: '',
    initialDiagnosis: '',
    approvedById: '',
    elaboratedById: '',
    observations: '',
  });
  const [stages, setStages] = useState<string[]>(DEFAULT_STAGES['MINTIC']);

  useEffect(() => {
    if (open) {
      usersService.getAssignable().then(setUsers).catch(() => {});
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
    if (!form.elaboratedById) return toast.error('Selecciona quién elabora el proceso');
    if (!form.dueDate) return toast.error('Ingresa la fecha límite');
    if (!form.negotiationValue) return toast.error('Ingresa el valor de negociación');
    setSaving(true);
    try {
      const payload: Record<string, unknown> = {
        ...form,
        stages: stages.filter(s => s.trim()).map((name, order) => ({ name, order: order + 1 })),
      };
      // Resolver responsables: usuario (UUID) vs opción especial (IKS / área -> label)
      const assigned = resolveAssignee(form.assignedToId);
      const elaborated = resolveAssignee(form.elaboratedById);
      const approved = resolveAssignee(form.approvedById);
      payload.assignedToId = assigned.id;
      payload.assignedToLabel = assigned.label;
      payload.elaboratedById = elaborated.id;
      payload.elaboratedByLabel = elaborated.label;
      payload.approvedById = approved.id;
      payload.approvedByLabel = approved.label;
      // limpiar opcionales vacíos / indefinidos
      ['assignedToId', 'assignedToLabel', 'elaboratedById', 'elaboratedByLabel',
       'approvedById', 'approvedByLabel', 'initialDiagnosis', 'observations'].forEach(k => {
        if (!payload[k]) delete payload[k];
      });
      await processesService.create(payload);
      toast.success('Proceso creado');
      onCreated();
      onClose();
    } catch (err: any) {
      const data = err?.response?.data;
      if (data?.missingFields?.length) {
        toast.error(
          `Cliente incompleto: ${data.missingFields.join(', ')}`,
          { duration: 7000 },
        );
      } else {
        toast.error(data?.message ?? 'Error al crear proceso');
      }
    } finally {
      setSaving(false);
    }
  };

  const areaTypes = AREA_TYPES[form.area] || [];

  return (
    <Modal open={open} onClose={onClose} title="Nuevo Proceso" size="xl">
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Identificación */}
        <div>
          <h4 className="mb-3 text-sm font-semibold uppercase text-gray-500 dark:text-gray-400">Identificación</h4>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Nombre del proceso *</label>
              <input className="input" value={form.name} onChange={e => set('name', e.target.value)} required placeholder="Ej: Declaración de Renta PN 2025" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Área *</label>
              <select className="input" value={form.area} onChange={e => handleAreaChange(e.target.value)}>
                {AREAS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Tipo de proceso *</label>
              <select className="input" value={form.processType} onChange={e => set('processType', e.target.value)} required>
                <option value="">Seleccionar...</option>
                {areaTypes.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </div>
            {!clientId && (
              <div className="sm:col-span-2">
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Cliente *</label>
                <select className="input" value={form.clientId} onChange={e => set('clientId', e.target.value)} required>
                  <option value="">Seleccionar cliente...</option>
                  {clients.map(c => <option key={c.id} value={c.id}>{c.fullName}</option>)}
                </select>
              </div>
            )}
          </div>
        </div>

        {/* Responsables */}
        <div>
          <h4 className="mb-3 text-sm font-semibold uppercase text-gray-500 dark:text-gray-400">Responsables</h4>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Responsable (asignado) *</label>
              <select className="input" value={form.assignedToId} onChange={e => set('assignedToId', e.target.value)} required>
                <option value="">Seleccionar...</option>
                <optgroup label="Usuarios">
                  {users.map(u => <option key={u.id} value={u.id}>{u.firstName} {u.lastName}</option>)}
                </optgroup>
                <optgroup label="Especiales">
                  {SPECIAL_ASSIGNEES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </optgroup>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Elaborado por *</label>
              <select className="input" value={form.elaboratedById} onChange={e => set('elaboratedById', e.target.value)} required>
                <option value="">Seleccionar...</option>
                <optgroup label="Usuarios">
                  {users.map(u => <option key={u.id} value={u.id}>{u.firstName} {u.lastName}</option>)}
                </optgroup>
                <optgroup label="Especiales">
                  {SPECIAL_ASSIGNEES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </optgroup>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Aprobado por</label>
              <select className="input" value={form.approvedById} onChange={e => set('approvedById', e.target.value)}>
                <option value="">Seleccionar (opcional)...</option>
                <optgroup label="Usuarios">
                  {users.map(u => <option key={u.id} value={u.id}>{u.firstName} {u.lastName}</option>)}
                </optgroup>
                <optgroup label="Especiales">
                  {SPECIAL_ASSIGNEES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </optgroup>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Estado inicial</label>
              <select className="input" value={form.status} onChange={e => set('status', e.target.value)}>
                {STATUSES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* Fechas y prioridad */}
        <div>
          <h4 className="mb-3 text-sm font-semibold uppercase text-gray-500 dark:text-gray-400">Planeación</h4>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Fecha inicio *</label>
              <input type="date" className="input" value={form.startDate} onChange={e => set('startDate', e.target.value)} required />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Fecha finalización *</label>
              <input type="date" className="input" value={form.dueDate} onChange={e => set('dueDate', e.target.value)} required />
            </div>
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
        </div>

        {/* Datos de negocio */}
        <div>
          <h4 className="mb-3 text-sm font-semibold uppercase text-gray-500 dark:text-gray-400">Datos de negocio</h4>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Valor de negociación (COP) *</label>
              <input
                type="number"
                step="0.01"
                min="0"
                className="input"
                value={form.negotiationValue}
                onChange={e => set('negotiationValue', e.target.value)}
                required
                placeholder="350000"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Diagnóstico inicial</label>
              <textarea
                className="input"
                rows={2}
                value={form.initialDiagnosis}
                onChange={e => set('initialDiagnosis', e.target.value)}
                placeholder="Ej: Empresa sin declarar renta desde 2022"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Observaciones</label>
              <textarea
                className="input"
                rows={2}
                value={form.observations}
                onChange={e => set('observations', e.target.value)}
                placeholder="Notas internas del proceso"
              />
            </div>
          </div>
        </div>

        {/* Etapas */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <h4 className="text-sm font-semibold uppercase text-gray-500 dark:text-gray-400">Etapas del proceso</h4>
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
                  <button type="button" onClick={() => removeStage(i)} className="text-red-400 hover:text-red-600">
                    <HiOutlineTrash className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary">Cancelar</button>
          <button type="submit" disabled={saving} className="btn-primary disabled:opacity-50">
            {saving ? 'Guardando...' : 'Crear Proceso'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
