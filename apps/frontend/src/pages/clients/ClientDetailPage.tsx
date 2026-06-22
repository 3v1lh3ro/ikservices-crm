import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  HiOutlineArrowLeft, HiOutlinePlus, HiOutlineUpload,
  HiOutlinePencil, HiOutlineTrash, HiOutlineDownload,
} from 'react-icons/hi';
import { clientsService } from '../../services/clients.service';
import { processesService } from '../../services/processes.service';
import ProcessModal from '../../components/processes/ProcessModal';
import ActivityModal from '../../components/activities/ActivityModal';
import DocumentUploadModal from '../../components/documents/DocumentUploadModal';
import ClientModal from '../../components/clients/ClientModal';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { useMasterPassword } from '../../context/MasterPasswordContext';

const trafficLightColors: Record<string, string> = {
  GREEN: 'bg-green-500', YELLOW: 'bg-yellow-500', RED: 'bg-red-500', BLUE: 'bg-blue-500',
};
const clientTypeLabels: Record<string, string> = {
  ISP: 'ISP',
  CLIENTE_ACTIVO: 'Cliente Activo',
  CLIENTE_EN_PROCESO: 'Cliente en Proceso',
  CLIENTE_POTENCIAL: 'Cliente Potencial',
  CLIENTE_INACTIVO: 'Cliente Inactivo',
  CLIENTE_MOROSO: 'Cliente Moroso',
  CLIENTE_CORPORATIVO: 'Corporativo',
  CLIENTE_ALIADO: 'Aliado Estratégico',
  CLIENTE_GUBERNAMENTAL: 'Gubernamental',
  CLIENTE_INTERNACIONAL: 'Internacional',
  PROSPECTO_FRIO: 'Prospecto Frío',
  CLIENTE_SUSPENDIDO: 'Suspendido',
  CLIENTE_PERDIDO: 'Perdido',
  REFERIDO: 'Referido',
};
const processStatusLabels: Record<string, { label: string; cls: string }> = {
  DIAGNOSTIC: { label: 'Diagnóstico', cls: 'badge-blue' },
  PROPOSAL_SENT: { label: 'Propuesta enviada', cls: 'badge-yellow' },
  APPROVED: { label: 'Aprobado', cls: 'badge-green' },
  REJECTED: { label: 'Rechazado', cls: 'badge-red' },
  IN_EXECUTION: { label: 'En ejecución', cls: 'badge-blue' },
  COMPLETED: { label: 'Finalizado', cls: 'badge-green' },
  SUSPENDED: { label: 'Suspendido', cls: 'badge-yellow' },
};
const activityStatusLabels: Record<string, { label: string; cls: string }> = {
  PENDING: { label: 'Pendiente', cls: 'badge-yellow' },
  IN_PROGRESS: { label: 'En Progreso', cls: 'badge-blue' },
  WAITING_CLIENT: { label: 'Esperando', cls: 'badge-yellow' },
  IN_REVIEW: { label: 'En Revision', cls: 'badge-blue' },
  COMPLETED: { label: 'Completada', cls: 'badge-green' },
  OVERDUE: { label: 'Vencida', cls: 'badge-red' },
};
const docStatusLabels: Record<string, { label: string; cls: string }> = {
  REQUESTED: { label: 'Solicitado', cls: 'badge-yellow' },
  UPLOADED: { label: 'Subido', cls: 'badge-blue' },
  PENDING: { label: 'Pendiente', cls: 'badge-yellow' },
  EXPIRED: { label: 'Vencido', cls: 'badge-red' },
  APPROVED: { label: 'Aprobado', cls: 'badge-green' },
};
const areaLabels: Record<string, string> = {
  MINTIC: 'MinTIC', ACCOUNTING: 'Contable',
  LEGAL: 'Jurídico', COMMERCIAL: 'Comercial', TECHNICAL: 'Técnico',
  MARKETING: 'Marketing', OPERATIONS: 'Operaciones',
};
const commercialStatusLabels: Record<string, string> = {
  NO_CONTRATADO: 'No contratado', COTIZADO: 'Cotizado', EN_SEGUIMIENTO: 'En seguimiento',
  PERDIDO: 'Perdido', CONTRATADO: 'Contratado',
};
const commercialAreaLabels: Record<string, string> = {
  MINTIC: 'Ministerio', COMMERCIAL: 'Comercial', ACCOUNTING: 'Contable', LEGAL: 'Jurídico',
};
const TABS = ['Informacion', 'Procesos', 'Actividades', 'Documentos', 'Bitácora'] as const;
type Tab = typeof TABS[number];

export default function ClientDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { requireMaster } = useMasterPassword();
  const [client, setClient] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Tab>('Informacion');
  const [processes, setProcesses] = useState<any[]>([]);
  const [activities, setActivities] = useState<any[]>([]);
  const [documents, setDocuments] = useState<any[]>([]);
  const [notes, setNotes] = useState<any[]>([]);
  const [newNote, setNewNote] = useState('');
  const [savingNote, setSavingNote] = useState(false);
  const [showProcessModal, setShowProcessModal] = useState(false);
  const [showActivityModal, setShowActivityModal] = useState(false);
  const [showDocModal, setShowDocModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  // inline status editing
  const [editingActivity, setEditingActivity] = useState<string | null>(null);
  const [editingProcess, setEditingProcess] = useState<string | null>(null);
  const [savingStatus, setSavingStatus] = useState(false);

  const loadClient = useCallback(async () => {
    if (!id) return;
    try {
      const data = await clientsService.getById(id);
      setClient(data);
    } catch {
      toast.error('Error al cargar cliente');
    } finally {
      setLoading(false);
    }
  }, [id]);

  const loadProcesses = useCallback(async () => {
    if (!id) return;
    try {
      const data = await processesService.getByClient(id);
      setProcesses(data);
    } catch { /* silent */ }
  }, [id]);

  const loadActivities = useCallback(async () => {
    if (!id) return;
    try {
      const { data } = await api.get('/activities', { params: { clientId: id, limit: 100 } });
      setActivities(data.data || []);
    } catch { /* silent */ }
  }, [id]);

  const loadDocuments = useCallback(async () => {
    if (!id) return;
    try {
      const data = await api.get(`/documents/client/${id}`);
      setDocuments(data.data);
    } catch { /* silent */ }
  }, [id]);

  const loadNotes = useCallback(async () => {
    if (!id) return;
    try {
      const res = await api.get(`/client-notes/client/${id}`);
      setNotes(res.data || []);
    } catch { /* silent */ }
  }, [id]);

  useEffect(() => { loadClient(); }, [loadClient]);
  useEffect(() => {
    if (tab === 'Procesos') loadProcesses();
    if (tab === 'Actividades') loadActivities();
    if (tab === 'Documentos') loadDocuments();
    if (tab === 'Bitácora') loadNotes();
  }, [tab, loadProcesses, loadActivities, loadDocuments, loadNotes]);

  const addNote = async () => {
    if (!newNote.trim() || !id) return;
    setSavingNote(true);
    try {
      await api.post('/client-notes', { clientId: id, text: newNote.trim() });
      setNewNote('');
      loadNotes();
      toast.success('Nota agregada');
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? 'Error al agregar la nota');
    } finally {
      setSavingNote(false);
    }
  };

  const deleteNote = async (noteId: string) => {
    if (!confirm('¿Eliminar esta nota?')) return;
    try {
      await api.delete(`/client-notes/${noteId}`);
      setNotes(prev => prev.filter(n => n.id !== noteId));
      toast.success('Nota eliminada');
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? 'Error al eliminar');
    }
  };

  const updateActivityStatus = async (actId: string, status: string) => {
    try {
      await api.put(`/activities/${actId}`, { status });
      setActivities(prev => prev.map(a => a.id === actId ? { ...a, status } : a));
      setEditingActivity(null);
      toast.success('Estado actualizado');
    } catch { toast.error('Error al actualizar'); }
  };

  const updateActivityProgress = async (actId: string, progressPercent: number) => {
    try {
      await api.put(`/activities/${actId}`, { progressPercent });
      setActivities(prev => prev.map(a => a.id === actId ? { ...a, progressPercent } : a));
    } catch { /* silent */ }
  };

  const updateProcessStatus = async (procId: string, status: string) => {
    try {
      await processesService.update(procId, { status });
      setProcesses(prev => prev.map(p => p.id === procId ? { ...p, status } : p));
      setEditingProcess(null);
      toast.success('Estado actualizado');
    } catch { toast.error('Error al actualizar'); }
  };

  const updateClientStatus = async (status: string) => {
    if (!id || status === client.status) return;
    setSavingStatus(true);
    try {
      await clientsService.update(id, { status });
      setClient((prev: any) => ({ ...prev, status }));
      toast.success(status === 'ACTIVO' ? 'Cliente marcado como activo' : 'Cliente marcado como inactivo');
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? 'Error al actualizar el estado');
    } finally {
      setSavingStatus(false);
    }
  };

  const deleteDocument = async (docId: string) => {
    if (!confirm('¿Eliminar este documento?')) return;
    const token = await requireMaster('delete_document', 'Eliminar documento');
    if (!token) return;
    try {
      await api.delete(`/documents/${docId}`, { headers: { 'X-Master-Token': token } });
      setDocuments(prev => prev.filter(d => d.id !== docId));
      toast.success('Documento eliminado');
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? 'Error al eliminar');
    }
  };

  if (loading) return <div className="py-12 text-center text-gray-500">Cargando...</div>;
  if (!client) return <div className="py-12 text-center text-gray-500">Cliente no encontrado</div>;

  return (
    <div>
      {/* Header */}
      <Link to="/clients" className="mb-4 inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200">
        <HiOutlineArrowLeft className="h-4 w-4" /> Volver a clientes
      </Link>

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className={`h-3 w-3 rounded-full ${trafficLightColors[client.trafficLight] || 'bg-gray-400'}`} />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{client.fullName}</h1>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  client.status === 'INACTIVO'
                    ? 'bg-gray-200 text-gray-600 dark:bg-dark-300 dark:text-gray-300'
                    : 'bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-green-400'
                }`}
              >
                {client.status === 'INACTIVO' ? 'Inactivo' : 'Activo'}
              </span>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {clientTypeLabels[client.clientType]} · {client.city}, {client.department}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <select
            className="input py-1.5 text-sm w-auto"
            value={client.status === 'INACTIVO' ? 'INACTIVO' : 'ACTIVO'}
            onChange={(e) => updateClientStatus(e.target.value)}
            disabled={savingStatus}
            title="Estado del cliente"
          >
            <option value="ACTIVO">Activo</option>
            <option value="INACTIVO">Inactivo</option>
          </select>
          <button onClick={() => setShowEditModal(true)} className="btn-secondary flex items-center gap-2 text-sm">
            <HiOutlinePencil className="h-4 w-4" /> Editar
          </button>
          {tab === 'Procesos' && (
            <button onClick={() => setShowProcessModal(true)} className="btn-primary flex items-center gap-2 text-sm">
              <HiOutlinePlus className="h-4 w-4" /> Nuevo Proceso
            </button>
          )}
          {tab === 'Actividades' && (
            <button onClick={() => setShowActivityModal(true)} className="btn-primary flex items-center gap-2 text-sm">
              <HiOutlinePlus className="h-4 w-4" /> Nueva Actividad
            </button>
          )}
          {tab === 'Documentos' && (
            <button onClick={() => setShowDocModal(true)} className="btn-primary flex items-center gap-2 text-sm">
              <HiOutlineUpload className="h-4 w-4" /> Subir Documento
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-6 flex gap-1 rounded-xl bg-gray-100 dark:bg-dark-300 p-1">
        {TABS.map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 rounded-lg py-2 text-sm font-medium transition-colors ${
              tab === t
                ? 'bg-white dark:bg-dark-200 text-brand-600 dark:text-brand-400 shadow-sm'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* TAB: Informacion */}
      {tab === 'Informacion' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="card">
            <h3 className="mb-4 font-semibold text-gray-900 dark:text-white">Informacion General</h3>
            <dl className="space-y-2">
              {([
                ['Tipo de cliente', clientTypeLabels[client.clientType]],
                ['Documento', `${client.documentIdType}: ${client.documentNumber}`],
                ['Correo electronico', client.email],
                ['Telefono', client.phone],
                [' Telefono alterno', client.alternatePhone || '—'],
                ['Direccion', client.address],
                ['Ciudad', `${client.city}, ${client.department}`],
                ['Origen', client.origin],
                ['Preferencia contacto', client.contactPreference],
                ['Clasificacion', client.classification],
                ['Comercial asignado', client.commercialName || '—'],
                ['Estado comercial', commercialStatusLabels[client.commercialStatus] || '—'],
                ['Área de interés', commercialAreaLabels[client.commercialArea] || '—'],
                ['Observación', client.commercialNotes || '—'],
                ['Fecha de inicio', client.startDate ? new Date(client.startDate).toLocaleDateString('es-CO') : '—'],
                ['Fecha de finalizacion', client.endDate ? new Date(client.endDate).toLocaleDateString('es-CO') : '—'],
              ] as [string, string][]).map(([k, v]) => (
                <div key={k} className="flex justify-between border-b border-gray-100 dark:border-dark-300 pb-1.5">
                  <dt className="text-sm text-gray-500 dark:text-gray-400">{k}</dt>
                  <dd className="text-sm font-medium text-gray-900 dark:text-white text-right">{v}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="card">
            <h3 className="mb-4 font-semibold text-gray-900 dark:text-white">Datos Empresariales</h3>
            <dl className="space-y-2">
              {([
                ['Razon social', client.companyName || '—'],
                ['NIT', client.nit || '—'],
                ['Tipo empresa', client.companyType || '—'],
                ['Representante legal', client.legalRepresentative || '—'],
                ['Telefono empresa', client.companyPhone || '—'],
                ['Correo corporativo', client.corporateEmail || '—'],
                ['Direccion empresa', client.companyAddress || '—'],
                ['Municipio empresa', client.companyCity ? `${client.companyCity}, ${client.companyDepartment}` : '—'],
                ['Pagina web', client.companyWebsite || '—'],
              ] as [string, string][]).map(([k, v]) => (
                <div key={k} className="flex justify-between border-b border-gray-100 dark:border-dark-300 pb-1.5">
                  <dt className="text-sm text-gray-500 dark:text-gray-400">{k}</dt>
                  <dd className="text-sm font-medium text-gray-900 dark:text-white text-right">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      )}

      {/* TAB: Procesos */}
      {tab === 'Procesos' && (
        <div className="card overflow-x-auto">
          {processes.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-gray-500 dark:text-gray-400">No hay procesos registrados</p>
              <button onClick={() => setShowProcessModal(true)} className="btn-primary mt-4 text-sm">
                Crear primer proceso
              </button>
            </div>
          ) : (
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-gray-200 dark:border-dark-300">
                  <th className="px-4 py-3 text-sm font-medium text-gray-500">Proceso</th>
                  <th className="px-4 py-3 text-sm font-medium text-gray-500">Area</th>
                  <th className="px-4 py-3 text-sm font-medium text-gray-500">Estado</th>
                  <th className="px-4 py-3 text-sm font-medium text-gray-500">Etapas</th>
                  <th className="px-4 py-3 text-sm font-medium text-gray-500">Fecha limite</th>
                  <th className="px-4 py-3 text-sm font-medium text-gray-500">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {processes.map(p => (
                  <tr key={p.id} className="border-b border-gray-100 dark:border-dark-300 hover:bg-gray-50 dark:hover:bg-dark-300">
                    <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">{p.name}</td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{areaLabels[p.area]}</td>
                    <td className="px-4 py-3">
                      {editingProcess === p.id ? (
                        <select
                          className="input py-1 text-xs"
                          value={p.status}
                          onChange={e => updateProcessStatus(p.id, e.target.value)}
                          onBlur={() => setEditingProcess(null)}
                          autoFocus
                        >
                          {Object.entries(processStatusLabels).map(([v, { label }]) => (
                            <option key={v} value={v}>{label}</option>
                          ))}
                        </select>
                      ) : (
                        <button onClick={() => setEditingProcess(p.id)}>
                          <span className={processStatusLabels[p.status]?.cls || 'badge-green'}>
                            {processStatusLabels[p.status]?.label || p.status}
                          </span>
                        </button>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">
                      {p.stages?.length ? `${p.stages.filter((s: any) => s.status === 'COMPLETED').length}/${p.stages.length}` : '—'}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">
                      {p.dueDate ? new Date(p.dueDate).toLocaleDateString('es-CO') : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => setEditingProcess(p.id)}
                        className="text-brand-500 hover:text-brand-600"
                        title="Editar estado"
                      >
                        <HiOutlinePencil className="h-5 w-5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* TAB: Actividades */}
      {tab === 'Actividades' && (
        <div className="card overflow-x-auto">
          {activities.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-gray-500 dark:text-gray-400">No hay actividades registradas</p>
              <button onClick={() => setShowActivityModal(true)} className="btn-primary mt-4 text-sm">
                Crear primera actividad
              </button>
            </div>
          ) : (
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-gray-200 dark:border-dark-300">
                  <th className="px-4 py-3 text-sm font-medium text-gray-500">Actividad</th>
                  <th className="px-4 py-3 text-sm font-medium text-gray-500">Area</th>
                  <th className="px-4 py-3 text-sm font-medium text-gray-500">Estado</th>
                  <th className="px-4 py-3 text-sm font-medium text-gray-500">Avance</th>
                  <th className="px-4 py-3 text-sm font-medium text-gray-500">Fecha limite</th>
                </tr>
              </thead>
              <tbody>
                {activities.map(a => (
                  <tr key={a.id} className="border-b border-gray-100 dark:border-dark-300 hover:bg-gray-50 dark:hover:bg-dark-300">
                    <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">{a.name}</td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{areaLabels[a.area]}</td>
                    <td className="px-4 py-3">
                      {editingActivity === a.id ? (
                        <select
                          className="input py-1 text-xs"
                          value={a.status}
                          onChange={e => updateActivityStatus(a.id, e.target.value)}
                          onBlur={() => setEditingActivity(null)}
                          autoFocus
                        >
                          {Object.entries(activityStatusLabels).map(([v, { label }]) => (
                            <option key={v} value={v}>{label}</option>
                          ))}
                        </select>
                      ) : (
                        <button onClick={() => setEditingActivity(a.id)}>
                          <span className={activityStatusLabels[a.status]?.cls || 'badge-yellow'}>
                            {activityStatusLabels[a.status]?.label || a.status}
                          </span>
                        </button>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <input
                          type="range"
                          min={0} max={100} step={5}
                          value={a.progressPercent}
                          onChange={e => updateActivityProgress(a.id, Number(e.target.value))}
                          className="h-1.5 w-20 accent-brand-500"
                        />
                        <span className="text-xs text-gray-500">{a.progressPercent}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">
                      {a.dueDate ? new Date(a.dueDate).toLocaleDateString('es-CO') : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* TAB: Documentos */}
      {tab === 'Documentos' && (
        <div className="card overflow-x-auto">
          {documents.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-gray-500 dark:text-gray-400">No hay documentos cargados</p>
              <button onClick={() => setShowDocModal(true)} className="btn-primary mt-4 text-sm">
                Subir primer documento
              </button>
            </div>
          ) : (
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-gray-200 dark:border-dark-300">
                  <th className="px-4 py-3 text-sm font-medium text-gray-500">Nombre</th>
                  <th className="px-4 py-3 text-sm font-medium text-gray-500">Area</th>
                  <th className="px-4 py-3 text-sm font-medium text-gray-500">Carpeta</th>
                  <th className="px-4 py-3 text-sm font-medium text-gray-500">Estado</th>
                  <th className="px-4 py-3 text-sm font-medium text-gray-500">Version</th>
                  <th className="px-4 py-3 text-sm font-medium text-gray-500">Vencimiento</th>
                  <th className="px-4 py-3 text-sm font-medium text-gray-500">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {documents.map(doc => (
                  <tr key={doc.id} className="border-b border-gray-100 dark:border-dark-300 hover:bg-gray-50 dark:hover:bg-dark-300">
                    <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">{doc.name}</td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{areaLabels[doc.area]}</td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{doc.folder}</td>
                    <td className="px-4 py-3">
                      <span className={docStatusLabels[doc.status]?.cls || 'badge-yellow'}>
                        {docStatusLabels[doc.status]?.label || doc.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">v{doc.version}</td>
                    <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">
                      {doc.expirationDate ? new Date(doc.expirationDate).toLocaleDateString('es-CO') : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <a
                          href={`http://localhost:3000/uploads/${doc.filePath}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-brand-500 hover:text-brand-600"
                          title="Descargar"
                        >
                          <HiOutlineDownload className="h-5 w-5" />
                        </a>
                        <button
                          onClick={() => deleteDocument(doc.id)}
                          className="text-red-400 hover:text-red-600"
                          title="Eliminar"
                        >
                          <HiOutlineTrash className="h-5 w-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* TAB: Bitácora (notas / observaciones de llamadas) */}
      {tab === 'Bitácora' && (
        <div className="space-y-4">
          <div className="card">
            <h3 className="mb-2 font-semibold text-gray-900 dark:text-white">Nueva observación</h3>
            <textarea
              className="input min-h-[80px]"
              value={newNote}
              onChange={e => setNewNote(e.target.value)}
              placeholder="Ej. Llamada 12/06: cliente interesado, pidió cotización CRC. Volver a contactar la próxima semana."
            />
            <div className="mt-2 flex justify-end">
              <button onClick={addNote} disabled={savingNote || !newNote.trim()} className="btn-primary text-sm disabled:opacity-50">
                {savingNote ? 'Guardando...' : 'Agregar observación'}
              </button>
            </div>
          </div>

          {notes.length === 0 ? (
            <div className="card py-10 text-center text-gray-500 dark:text-gray-400">
              No hay observaciones registradas
            </div>
          ) : (
            <div className="space-y-3">
              {notes.map(n => (
                <div key={n.id} className="card">
                  <div className="mb-1 flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-900 dark:text-white">
                      {n.author ? `${n.author.firstName} ${n.author.lastName}` : 'Sistema'}
                    </span>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-gray-400">
                        {new Date(n.createdAt).toLocaleString('es-CO')}
                      </span>
                      <button onClick={() => deleteNote(n.id)} className="text-red-400 hover:text-red-600" title="Eliminar">
                        <HiOutlineTrash className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <p className="whitespace-pre-wrap text-sm text-gray-700 dark:text-gray-300">{n.text}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Modales */}
      <ProcessModal
        open={showProcessModal}
        onClose={() => setShowProcessModal(false)}
        onCreated={loadProcesses}
        clientId={id}
      />
      <ActivityModal
        open={showActivityModal}
        onClose={() => setShowActivityModal(false)}
        onCreated={loadActivities}
        clientId={id}
      />
      {id && (
        <DocumentUploadModal
          open={showDocModal}
          onClose={() => setShowDocModal(false)}
          onUploaded={loadDocuments}
          clientId={id}
        />
      )}
      <ClientModal
        open={showEditModal}
        onClose={() => setShowEditModal(false)}
        onCreated={loadClient}
        client={client}
      />
    </div>
  );
}
