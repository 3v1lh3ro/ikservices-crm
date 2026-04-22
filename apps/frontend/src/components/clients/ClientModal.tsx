import { useState } from 'react';
import Modal from '../common/Modal';
import { clientsService } from '../../services/clients.service';
import toast from 'react-hot-toast';

interface Props {
  open: boolean;
  onClose: () => void;
  onCreated: () => void;
}

export default function ClientModal({ open, onClose, onCreated }: Props) {
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    fullName: '', clientType: 'PROSPECT', documentIdType: 'NIT', documentNumber: '',
    phone: '', email: '', address: '', city: 'Pasto', department: 'Narino',
    origin: 'COMMERCIAL_CALL', contactPreference: 'WHATSAPP',
    classification: 'PROSPECT_COLD', trafficLight: 'GREEN',
    companyName: '', nit: '', companyType: '', legalRepresentative: '',
    companyPhone: '', corporateEmail: '', companyAddress: '', companyCity: '', companyWebsite: '',
  });

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload: Record<string, unknown> = { ...form };
      ['companyName', 'nit', 'companyType', 'legalRepresentative'].forEach(k => {
        if (!payload[k]) delete payload[k];
      });
      await clientsService.create(payload);
      toast.success('Cliente creado');
      onCreated();
      onClose();
    } catch {
      toast.error('Error al crear cliente');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Nuevo Cliente" size="xl">
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Identificacion */}
        <div>
          <h4 className="mb-3 text-sm font-semibold uppercase text-gray-500 dark:text-gray-400">Identificacion</h4>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Nombre completo / Razon social *</label>
              <input className="input" value={form.fullName} onChange={e => set('fullName', e.target.value)} required placeholder="Redes del Sur S.A.S." />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Tipo de cliente *</label>
              <select className="input" value={form.clientType} onChange={e => set('clientType', e.target.value)}>
                <option value="ISP_ACTIVE">ISP Activo</option>
                <option value="ISP_IN_CREATION">ISP en Creacion</option>
                <option value="CORPORATE">Corporativo</option>
                <option value="PROSPECT">Prospecto</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Tipo documento *</label>
              <select className="input" value={form.documentIdType} onChange={e => set('documentIdType', e.target.value)}>
                <option value="CC">Cedula de Ciudadania</option>
                <option value="NIT">NIT</option>
                <option value="CE">Cedula Extranjeria</option>
                <option value="PASSPORT">Pasaporte</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Numero de documento *</label>
              <input className="input" value={form.documentNumber} onChange={e => set('documentNumber', e.target.value)} required placeholder="900123456-7" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Semaforo comercial</label>
              <select className="input" value={form.trafficLight} onChange={e => set('trafficLight', e.target.value)}>
                <option value="GREEN">Verde - Activo</option>
                <option value="YELLOW">Amarillo - En proceso</option>
                <option value="RED">Rojo - Moroso</option>
                <option value="BLUE">Azul - Fidelizado</option>
              </select>
            </div>
          </div>
        </div>

        {/* Contacto */}
        <div>
          <h4 className="mb-3 text-sm font-semibold uppercase text-gray-500 dark:text-gray-400">Contacto</h4>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Telefono *</label>
              <input className="input" value={form.phone} onChange={e => set('phone', e.target.value)} required placeholder="3146605762" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Correo electronico *</label>
              <input type="email" className="input" value={form.email} onChange={e => set('email', e.target.value)} required placeholder="cliente@empresa.com" />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Direccion *</label>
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
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Como llego el cliente</label>
              <select className="input" value={form.origin} onChange={e => set('origin', e.target.value)}>
                <option value="SOCIAL_MEDIA">Redes sociales</option>
                <option value="WEBSITE">Pagina web</option>
                <option value="REFERRAL">Referido</option>
                <option value="COMMERCIAL_CALL">Llamada comercial</option>
                <option value="EVENT">Evento / Feria</option>
                <option value="ADVERTISING">Publicidad</option>
                <option value="OTHER">Otro</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Preferencia de contacto</label>
              <select className="input" value={form.contactPreference} onChange={e => set('contactPreference', e.target.value)}>
                <option value="WHATSAPP">WhatsApp</option>
                <option value="CALL">Llamada</option>
                <option value="EMAIL">Correo electronico</option>
              </select>
            </div>
          </div>
        </div>

        {/* Datos empresariales */}
        <div>
          <h4 className="mb-3 text-sm font-semibold uppercase text-gray-500 dark:text-gray-400">Datos Empresariales</h4>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Razon social</label>
              <input className="input" value={form.companyName} onChange={e => set('companyName', e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">NIT</label>
              <input className="input" value={form.nit} onChange={e => set('nit', e.target.value)} />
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
                <option value="FOUNDATION">Fundacion</option>
                <option value="OTHER">Otra</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Representante legal</label>
              <input className="input" value={form.legalRepresentative} onChange={e => set('legalRepresentative', e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Telefono empresa *</label>
              <input className="input" value={form.companyPhone} onChange={e => set('companyPhone', e.target.value)} required placeholder="6027XXXXXX" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Correo corporativo *</label>
              <input type="email" className="input" value={form.corporateEmail} onChange={e => set('corporateEmail', e.target.value)} required placeholder="info@empresa.com" />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Direccion empresa *</label>
              <input className="input" value={form.companyAddress} onChange={e => set('companyAddress', e.target.value)} required placeholder="Calle 18 #25-30" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Municipio empresa *</label>
              <input className="input" value={form.companyCity} onChange={e => set('companyCity', e.target.value)} required placeholder="Pasto" />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Pagina web *</label>
              <input className="input" value={form.companyWebsite} onChange={e => set('companyWebsite', e.target.value)} required placeholder="https://empresa.com" />
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary">Cancelar</button>
          <button type="submit" disabled={saving} className="btn-primary disabled:opacity-50">
            {saving ? 'Guardando...' : 'Crear Cliente'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
