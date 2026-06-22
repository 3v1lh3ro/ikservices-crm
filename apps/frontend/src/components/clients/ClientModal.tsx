import { useState, useEffect } from 'react';
import Modal from '../common/Modal';
import { clientsService } from '../../services/clients.service';
import toast from 'react-hot-toast';

interface Props {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
  client?: any | null; // si viene, el modal opera en modo edición
}

const CLIENT_TYPES: Array<[string, string]> = [
  ['ISP', 'ISP (Proveedor de Internet)'],
  ['CLIENTE_ACTIVO', 'Cliente Activo'],
  ['CLIENTE_EN_PROCESO', 'Cliente en Proceso'],
  ['CLIENTE_POTENCIAL', 'Cliente Potencial (Lead)'],
  ['CLIENTE_INACTIVO', 'Cliente Inactivo'],
  ['CLIENTE_MOROSO', 'Cliente Moroso'],
  ['CLIENTE_CORPORATIVO', 'Cliente Corporativo'],
  ['CLIENTE_ALIADO', 'Aliado Estratégico'],
  ['CLIENTE_GUBERNAMENTAL', 'Gubernamental'],
  ['CLIENTE_INTERNACIONAL', 'Internacional'],
  ['PROSPECTO_FRIO', 'Prospecto Frío'],
  ['CLIENTE_SUSPENDIDO', 'Suspendido'],
  ['CLIENTE_PERDIDO', 'Perdido'],
  ['REFERIDO', 'Referido'],
];

const CLIENT_ORIGINS: Array<[string, string]> = [
  ['REFERIDO', 'Referido'],
  ['BASE_DATOS_DATIC', 'Base de datos (DATIC)'],
  ['EVENTO', 'Evento (Andina Link, feria)'],
  ['REDES_SOCIALES', 'Redes sociales (FB, IG, TikTok)'],
  ['PAGINA_WEB', 'Página web'],
  ['WHATSAPP', 'WhatsApp'],
  ['LLAMADA_FRIA', 'Llamada en frío'],
  ['EMAIL_MARKETING', 'Email marketing'],
  ['ALIANZAS', 'Alianzas comerciales'],
  ['PUBLICIDAD_PAGA', 'Publicidad paga (Meta / Google Ads)'],
  ['RECOMPRA', 'Recompra / cliente antiguo'],
  ['ONE_TO_ONE', 'One to One (voz a voz)'],
  ['VISITA_PRESENCIAL', 'Visita presencial'],
  ['OTRO', 'Otro'],
];

const TAX_REGIMES: Array<[string, string]> = [
  ['COMUN', 'Común'],
  ['SIMPLIFICADO', 'Simplificado'],
  ['ESPECIAL', 'Especial'],
  ['GRAN_CONTRIBUYENTE', 'Gran Contribuyente'],
  ['REGIMEN_SIMPLE', 'Régimen Simple de Tributación'],
  ['NO_RESPONSABLE_IVA', 'No Responsable de IVA'],
];

const DIAN_RESPONSIBILITIES = [
  'IVA', 'Retefuente', 'ICA', 'Renta',
  'Información Exógena', 'Nómina Electrónica',
  'Facturación Electrónica', 'Autorretenedor',
  'Informante de Beneficiarios Finales', 'Obligado a llevar contabilidad',
];

const EMPTY_FORM = {
  fullName: '', clientType: 'CLIENTE_POTENCIAL', documentIdType: 'NIT', documentNumber: '',
  phone: '', email: '', address: '', city: 'Pasto', department: 'Narino',
  origin: 'LLAMADA_FRIA', contactPreference: 'WHATSAPP',
  classification: 'PROSPECT_COLD', trafficLight: 'GREEN',
  companyName: '', nit: '', companyType: '', legalRepresentative: '',
  companyPhone: '', corporateEmail: '', companyAddress: '', companyCity: '', companyWebsite: '',
  niifGroup: '', taxRegime: '', ciiuCode: '', ciiuDescription: '',
  startDate: '', endDate: '', commercialName: '',
  commercialStatus: '', commercialArea: '', commercialNotes: '',
};

type ClientForm = typeof EMPTY_FORM;

function formFromClient(c: any): ClientForm {
  const f: any = { ...EMPTY_FORM };
  for (const k of Object.keys(EMPTY_FORM)) {
    if (c[k] !== undefined && c[k] !== null) f[k] = c[k];
  }
  // Las fechas vienen como ISO/'YYYY-MM-DD'; el input date necesita 'YYYY-MM-DD'
  f.startDate = c.startDate ? String(c.startDate).slice(0, 10) : '';
  f.endDate = c.endDate ? String(c.endDate).slice(0, 10) : '';
  return f as ClientForm;
}

export default function ClientModal({ open, onClose, onCreated, client }: Props) {
  const isEdit = !!client;
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<ClientForm>(EMPTY_FORM);
  const [dianResp, setDianResp] = useState<string[]>([]);

  // Al abrir, precargar datos del cliente (edición) o limpiar (creación)
  useEffect(() => {
    if (!open) return;
    if (client) {
      setForm(formFromClient(client));
      setDianResp(Array.isArray(client.dianResponsibilities) ? client.dianResponsibilities : []);
    } else {
      setForm(EMPTY_FORM);
      setDianResp([]);
    }
  }, [open, client]);

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  const toggleDian = (r: string) => {
    setDianResp(prev => prev.includes(r) ? prev.filter(x => x !== r) : [...prev, r]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload: Record<string, unknown> = { ...form, dianResponsibilities: dianResp };
      // Limpiar cualquier campo opcional vacío para que el backend reciba undefined
      // (ej. corporateEmail valida formato email y rechaza cadena vacía).
      Object.keys(payload).forEach(k => {
        if (payload[k] === '') delete payload[k];
      });
      if (isEdit) {
        await clientsService.update(client.id, payload);
        toast.success('Cliente actualizado');
      } else {
        await clientsService.create(payload);
        toast.success('Cliente creado');
      }
      onCreated();
      onClose();
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? (isEdit ? 'Error al actualizar cliente' : 'Error al crear cliente'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={isEdit ? 'Editar Cliente' : 'Nuevo Cliente'} size="xl">
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Identificación */}
        <div>
          <h4 className="mb-3 text-sm font-semibold uppercase text-gray-500 dark:text-gray-400">Identificación</h4>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Nombre completo / Razón social *</label>
              <input className="input" value={form.fullName} onChange={e => set('fullName', e.target.value)} required placeholder="Redes del Sur S.A.S." />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Tipo de cliente *</label>
              <select className="input" value={form.clientType} onChange={e => set('clientType', e.target.value)}>
                {CLIENT_TYPES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Tipo documento *</label>
              <select className="input" value={form.documentIdType} onChange={e => set('documentIdType', e.target.value)}>
                <option value="CC">Cédula de Ciudadanía</option>
                <option value="NIT">NIT</option>
                <option value="CE">Cédula Extranjería</option>
                <option value="PASSPORT">Pasaporte</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Número de documento *</label>
              <input className="input" value={form.documentNumber} onChange={e => set('documentNumber', e.target.value)} required placeholder="900123456-7" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Semáforo comercial</label>
              <select className="input" value={form.trafficLight} onChange={e => set('trafficLight', e.target.value)}>
                <option value="GREEN">Verde - Activo</option>
                <option value="YELLOW">Amarillo - En proceso</option>
                <option value="RED">Rojo - Moroso</option>
                <option value="BLUE">Azul - Fidelizado</option>
              </select>
            </div>
          </div>
        </div>

        {/* Vinculación comercial */}
        <div>
          <h4 className="mb-3 text-sm font-semibold uppercase text-gray-500 dark:text-gray-400">Vinculación Comercial</h4>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Fecha de inicio</label>
              <input type="date" className="input" value={form.startDate} onChange={e => set('startDate', e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Fecha de finalización</label>
              <input type="date" className="input" value={form.endDate} onChange={e => set('endDate', e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Nombre del comercial</label>
              <input className="input" value={form.commercialName} onChange={e => set('commercialName', e.target.value)} placeholder="Ej. María Gómez" />
            </div>
          </div>
        </div>

        {/* Seguimiento comercial (prospectos / cotizaciones) */}
        <div>
          <h4 className="mb-3 text-sm font-semibold uppercase text-gray-500 dark:text-gray-400">Seguimiento Comercial</h4>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Estado comercial</label>
              <select className="input" value={form.commercialStatus} onChange={e => set('commercialStatus', e.target.value)}>
                <option value="">Sin definir</option>
                <option value="NO_CONTRATADO">No contratado</option>
                <option value="COTIZADO">Cotizado</option>
                <option value="EN_SEGUIMIENTO">En seguimiento</option>
                <option value="PERDIDO">Perdido</option>
                <option value="CONTRATADO">Contratado</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Área de interés</label>
              <select className="input" value={form.commercialArea} onChange={e => set('commercialArea', e.target.value)}>
                <option value="">Sin definir</option>
                <option value="MINTIC">Ministerio (MinTIC)</option>
                <option value="COMMERCIAL">Comercial</option>
                <option value="ACCOUNTING">Contable</option>
                <option value="LEGAL">Jurídico</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Observación</label>
              <textarea
                className="input min-h-[72px]"
                value={form.commercialNotes}
                onChange={e => set('commercialNotes', e.target.value)}
                placeholder="Proceso cotizado/contratado y qué pasó con el cliente..."
              />
            </div>
          </div>
        </div>

        {/* Contacto */}
        <div>
          <h4 className="mb-3 text-sm font-semibold uppercase text-gray-500 dark:text-gray-400">Contacto</h4>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Teléfono *</label>
              <input className="input" value={form.phone} onChange={e => set('phone', e.target.value)} required placeholder="3146605762" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Correo electrónico *</label>
              <input type="email" className="input" value={form.email} onChange={e => set('email', e.target.value)} required placeholder="cliente@empresa.com" />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Dirección *</label>
              <input className="input" value={form.address} onChange={e => set('address', e.target.value)} required placeholder="Carrera 9 #M36" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Ciudad *</label>
              <input className="input" value={form.city} onChange={e => set('city', e.target.value)} required />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Departamento *</label>
              <input className="input" value={form.department} onChange={e => set('department', e.target.value)} required />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Cómo llegó el cliente *</label>
              <select className="input" value={form.origin} onChange={e => set('origin', e.target.value)}>
                {CLIENT_ORIGINS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Preferencia de contacto</label>
              <select className="input" value={form.contactPreference} onChange={e => set('contactPreference', e.target.value)}>
                <option value="WHATSAPP">WhatsApp</option>
                <option value="CALL">Llamada</option>
                <option value="EMAIL">Correo electrónico</option>
              </select>
            </div>
          </div>
        </div>

        {/* Datos empresariales */}
        <div>
          <h4 className="mb-1 text-sm font-semibold uppercase text-gray-500 dark:text-gray-400">Datos Empresariales</h4>
          <p className="mb-3 text-xs text-gray-400">Opcionales — para prospectos / cotizaciones basta con los datos básicos de arriba.</p>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Razón social</label>
              <input className="input" value={form.companyName} onChange={e => set('companyName', e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">NIT</label>
              <input className="input" value={form.nit} onChange={e => set('nit', e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Representante legal</label>
              <input className="input" value={form.legalRepresentative} onChange={e => set('legalRepresentative', e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Tipo de empresa</label>
              <select className="input" value={form.companyType} onChange={e => set('companyType', e.target.value)}>
                <option value="">Seleccionar...</option>
                <option value="SAS">S.A.S.</option>
                <option value="LTDA">Ltda.</option>
                <option value="NATURAL_PERSON">Persona Natural</option>
                <option value="COOPERATIVE">Cooperativa</option>
                <option value="SA">S.A.</option>
                <option value="FOUNDATION">Fundación</option>
                <option value="OTHER">Otra</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Teléfono empresa</label>
              <input className="input" value={form.companyPhone} onChange={e => set('companyPhone', e.target.value)} placeholder="6027XXXXXX" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Correo corporativo</label>
              <input type="email" className="input" value={form.corporateEmail} onChange={e => set('corporateEmail', e.target.value)} placeholder="info@empresa.com" />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Dirección empresa</label>
              <input className="input" value={form.companyAddress} onChange={e => set('companyAddress', e.target.value)} placeholder="Calle 18 #25-30" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Municipio empresa</label>
              <input className="input" value={form.companyCity} onChange={e => set('companyCity', e.target.value)} placeholder="Pasto" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Página web</label>
              <input className="input" value={form.companyWebsite} onChange={e => set('companyWebsite', e.target.value)} placeholder="https://empresa.com" />
            </div>
          </div>
        </div>

        {/* Información tributaria / NIIF */}
        <div>
          <h4 className="mb-3 text-sm font-semibold uppercase text-gray-500 dark:text-gray-400">Información Tributaria (NIIF / DIAN)</h4>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Grupo NIIF</label>
              <select className="input" value={form.niifGroup} onChange={e => set('niifGroup', e.target.value)}>
                <option value="">Seleccionar...</option>
                <option value="GRUPO_I">Grupo I — NIIF Plenas (grandes empresas)</option>
                <option value="GRUPO_II">Grupo II — NIIF para PYMES</option>
                <option value="GRUPO_III">Grupo III — Contabilidad simplificada</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Régimen tributario</label>
              <select className="input" value={form.taxRegime} onChange={e => set('taxRegime', e.target.value)}>
                <option value="">Seleccionar...</option>
                {TAX_REGIMES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Código CIIU</label>
              <input className="input" value={form.ciiuCode} onChange={e => set('ciiuCode', e.target.value)} placeholder="6110" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Actividad económica</label>
              <input className="input" value={form.ciiuDescription} onChange={e => set('ciiuDescription', e.target.value)} placeholder="Telecomunicaciones alámbricas" />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">Responsabilidades DIAN</label>
              <div className="flex flex-wrap gap-2">
                {DIAN_RESPONSIBILITIES.map(r => (
                  <button
                    type="button"
                    key={r}
                    onClick={() => toggleDian(r)}
                    className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                      dianResp.includes(r)
                        ? 'bg-brand-500 text-white border-brand-500'
                        : 'bg-white dark:bg-dark-200 text-gray-600 dark:text-gray-300 border-gray-300 dark:border-dark-400 hover:border-brand-500'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary">Cancelar</button>
          <button type="submit" disabled={saving} className="btn-primary disabled:opacity-50">
            {saving ? 'Guardando...' : isEdit ? 'Guardar cambios' : 'Crear Cliente'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
