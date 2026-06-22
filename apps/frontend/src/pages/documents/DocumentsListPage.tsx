import { useState, useEffect, useCallback } from 'react';
import { HiOutlineUpload, HiOutlineFolder, HiOutlineDownload, HiOutlineTrash } from 'react-icons/hi';
import { clientsService } from '../../services/clients.service';
import DocumentUploadModal from '../../components/documents/DocumentUploadModal';
import api from '../../services/api';
import toast from 'react-hot-toast';
import { useMasterPassword } from '../../context/MasterPasswordContext';
import { usePermissions } from '../../context/PermissionsContext';

const areaLabels: Record<string, string> = {
  MINTIC: 'MinTIC', ACCOUNTING: 'Contabilidad',
  LEGAL: 'Juridico', COMMERCIAL: 'Comercial', TECHNICAL: 'Tecnico',
};
const statusLabels: Record<string, { label: string; cls: string }> = {
  REQUESTED: { label: 'Solicitado', cls: 'badge-yellow' },
  UPLOADED: { label: 'Subido', cls: 'badge-blue' },
  PENDING: { label: 'Pendiente', cls: 'badge-yellow' },
  EXPIRED: { label: 'Vencido', cls: 'badge-red' },
  APPROVED: { label: 'Aprobado', cls: 'badge-green' },
};

export default function DocumentsListPage() {
  const { requireMaster } = useMasterPassword();
  const { can } = usePermissions();
  const [documents, setDocuments] = useState<any[]>([]);
  const [clients, setClients] = useState<{ id: string; fullName: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedClientId, setSelectedClientId] = useState('');
  const [filterArea, setFilterArea] = useState('');
  const [filterClientId, setFilterClientId] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/documents');
      setDocuments(data.data || []);
    } catch {
      toast.error('Error al cargar documentos');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    clientsService.getAll(1, 100).then(r => setClients(r.data || [])).catch(() => {});
  }, [load]);

  const deleteDoc = async (id: string) => {
    if (!confirm('¿Eliminar este documento?')) return;
    const token = await requireMaster('delete_document', 'Eliminar documento');
    if (!token) return;
    try {
      await api.delete(`/documents/${id}`, { headers: { 'X-Master-Token': token } });
      setDocuments(prev => prev.filter(d => d.id !== id));
      toast.success('Documento eliminado');
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? 'Error al eliminar');
    }
  };

  const filtered = documents.filter(d =>
    (!filterArea || d.area === filterArea) &&
    (!filterClientId || d.clientId === filterClientId)
  );

  // Agrupar por cliente y, dentro de cada cliente, por carpeta
  const grouped = filtered.reduce((acc: Record<string, Record<string, any[]>>, d) => {
    const clientKey = d.client?.fullName || 'Sin cliente';
    const folderKey = d.folder || 'Sin carpeta';
    (acc[clientKey] ||= {});
    (acc[clientKey][folderKey] ||= []).push(d);
    return acc;
  }, {});
  const clientKeys = Object.keys(grouped).sort((a, b) => a.localeCompare(b, 'es'));

  const uploaderName = (doc: any) =>
    doc.uploadedBy ? `${doc.uploadedBy.firstName} ${doc.uploadedBy.lastName}` : '—';

  // Para el modal necesitamos un clientId — si hay uno seleccionado lo usamos
  const uploadClientId = selectedClientId || clients[0]?.id || '';

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Documentos</h1>
          <p className="text-gray-500 dark:text-gray-400">Gestion documental por area</p>
        </div>
        {can('documentos', 'crear') && (
          <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
            <HiOutlineUpload className="h-5 w-5" /> Subir Documento
          </button>
        )}
      </div>

      {/* Area folders (filtro visual) */}
      <div className="mb-6 grid grid-cols-3 gap-3 sm:grid-cols-5">
        {Object.entries(areaLabels).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setFilterArea(filterArea === key ? '' : key)}
            className={`card flex flex-col items-center gap-2 py-4 transition-colors ${
              filterArea === key
                ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/10'
                : 'hover:border-brand-400'
            }`}
          >
            <HiOutlineFolder className={`h-7 w-7 ${filterArea === key ? 'text-brand-500' : 'text-gray-400'}`} />
            <span className={`text-xs font-medium ${filterArea === key ? 'text-brand-600 dark:text-brand-400' : 'text-gray-600 dark:text-gray-300'}`}>
              {label}
            </span>
            <span className="text-xs text-gray-400">
              {documents.filter(d => d.area === key).length} docs
            </span>
          </button>
        ))}
      </div>

      {/* Filtro por cliente + selector cliente para upload */}
      {clients.length > 0 && (
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-6">
          <div className="flex items-center gap-3">
            <label className="text-sm text-gray-500 dark:text-gray-400">Filtrar por cliente:</label>
            <select
              className="input w-64 py-1.5 text-sm"
              value={filterClientId}
              onChange={e => setFilterClientId(e.target.value)}
            >
              <option value="">Todos los clientes</option>
              {clients.map(c => (
                <option key={c.id} value={c.id}>{c.fullName}</option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-3">
            <label className="text-sm text-gray-500 dark:text-gray-400">Cliente para subir:</label>
            <select
              className="input w-64 py-1.5 text-sm"
              value={selectedClientId}
              onChange={e => setSelectedClientId(e.target.value)}
            >
              <option value="">Seleccionar cliente...</option>
              {clients.map(c => (
                <option key={c.id} value={c.id}>{c.fullName}</option>
              ))}
            </select>
          </div>
        </div>
      )}

      {loading ? (
        <div className="card"><p className="py-8 text-center text-gray-500">Cargando...</p></div>
      ) : filtered.length === 0 ? (
        <div className="card">
          <p className="py-8 text-center text-gray-500">
            {filterArea || filterClientId ? 'No hay documentos con los filtros seleccionados' : 'No hay documentos registrados'}
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {clientKeys.map(clientName => {
            const folders = grouped[clientName];
            const folderKeys = Object.keys(folders).sort((a, b) => a.localeCompare(b, 'es'));
            const totalDocs = folderKeys.reduce((n, f) => n + folders[f].length, 0);
            return (
              <div key={clientName} className="card overflow-hidden p-0">
                <div className="flex items-center gap-2 border-b border-gray-200 bg-gray-50 px-4 py-3 dark:border-dark-300 dark:bg-dark-300/50">
                  <HiOutlineFolder className="h-5 w-5 text-brand-500" />
                  <h3 className="font-semibold text-gray-900 dark:text-white">{clientName}</h3>
                  <span className="text-xs text-gray-400">{totalDocs} doc{totalDocs === 1 ? '' : 's'}</span>
                </div>
                {folderKeys.map(folderName => (
                  <div key={folderName}>
                    <div className="flex items-center gap-2 bg-gray-50/60 px-6 py-2 text-sm font-medium text-gray-600 dark:bg-dark-300/30 dark:text-gray-300">
                      <HiOutlineFolder className="h-4 w-4 text-gray-400" /> {folderName}
                      <span className="text-xs text-gray-400">({folders[folderName].length})</span>
                    </div>
                    <table className="w-full text-left">
                      <tbody>
                        {folders[folderName].map(doc => (
                          <tr key={doc.id} className="border-b border-gray-100 dark:border-dark-300 hover:bg-gray-50 dark:hover:bg-dark-300">
                            <td className="px-6 py-3 font-medium text-gray-900 dark:text-white">{doc.name}</td>
                            <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{areaLabels[doc.area] || doc.area}</td>
                            <td className="px-4 py-3">
                              <span className={statusLabels[doc.status]?.cls || 'badge-yellow'}>
                                {statusLabels[doc.status]?.label || doc.status}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">v{doc.version}</td>
                            <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300" title="Subido por">{uploaderName(doc)}</td>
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
                                {can('documentos', 'eliminar') && (
                                  <button
                                    onClick={() => deleteDoc(doc.id)}
                                    className="text-red-400 hover:text-red-600"
                                    title="Eliminar"
                                  >
                                    <HiOutlineTrash className="h-5 w-5" />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      )}

      {uploadClientId && (
        <DocumentUploadModal
          open={showModal}
          onClose={() => setShowModal(false)}
          onUploaded={load}
          clientId={uploadClientId}
        />
      )}
      {!uploadClientId && showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="card max-w-sm p-8 text-center shadow-2xl">
            <p className="mb-4 text-gray-700 dark:text-gray-300">
              Selecciona un cliente primero para subir un documento
            </p>
            <button onClick={() => setShowModal(false)} className="btn-secondary">Cerrar</button>
          </div>
        </div>
      )}
    </div>
  );
}
