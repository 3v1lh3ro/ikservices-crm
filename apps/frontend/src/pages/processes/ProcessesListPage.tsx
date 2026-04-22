import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { HiOutlinePlus, HiOutlineCheckCircle } from 'react-icons/hi';
import { processesService } from '../../services/processes.service';
import ProcessModal from '../../components/processes/ProcessModal';
import toast from 'react-hot-toast';
import { usePermissions } from '../../context/PermissionsContext';

const statusLabels: Record<string, { label: string; cls: string }> = {
  DIAGNOSTIC: { label: 'Diagnóstico', cls: 'badge-blue' },
  PROPOSAL_SENT: { label: 'Propuesta enviada', cls: 'badge-yellow' },
  APPROVED: { label: 'Aprobado', cls: 'badge-green' },
  REJECTED: { label: 'Rechazado', cls: 'badge-red' },
  IN_EXECUTION: { label: 'En ejecución', cls: 'badge-blue' },
  COMPLETED: { label: 'Finalizado', cls: 'badge-green' },
  SUSPENDED: { label: 'Suspendido', cls: 'badge-yellow' },
};
const areaLabels: Record<string, string> = {
  MINTIC: 'MinTIC', ACCOUNTING: 'Contable',
  LEGAL: 'Jurídico', COMMERCIAL: 'Comercial', TECHNICAL: 'Técnico',
  MARKETING: 'Marketing', OPERATIONS: 'Operaciones',
};

export default function ProcessesListPage() {
  const { can } = usePermissions();
  const [processes, setProcesses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await processesService.getAll();
      setProcesses(result.data || []);
    } catch {
      toast.error('Error al cargar procesos');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const updateStatus = async (id: string, status: string) => {
    try {
      await processesService.update(id, { status });
      setProcesses(prev => prev.map(p => p.id === id ? { ...p, status } : p));
      setEditingId(null);
      toast.success('Estado actualizado');
    } catch { toast.error('Error al actualizar'); }
  };

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Procesos</h1>
          <p className="text-gray-500 dark:text-gray-400">
            Gestion de procesos MinTIC, contables, juridicos y comerciales
          </p>
        </div>
        {can('procesos', 'crear') && (
          <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
            <HiOutlinePlus className="h-5 w-5" /> Nuevo Proceso
          </button>
        )}
      </div>

      <div className="card overflow-x-auto">
        {loading ? (
          <p className="py-8 text-center text-gray-500">Cargando...</p>
        ) : processes.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-gray-500 dark:text-gray-400">No hay procesos registrados</p>
            {can('procesos', 'crear') && (
              <button onClick={() => setShowModal(true)} className="btn-primary mt-4 text-sm">
                Crear primer proceso
              </button>
            )}
          </div>
        ) : (
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-gray-200 dark:border-dark-300">
                <th className="px-4 py-3 text-sm font-medium text-gray-500">Proceso</th>
                <th className="px-4 py-3 text-sm font-medium text-gray-500">Area</th>
                <th className="px-4 py-3 text-sm font-medium text-gray-500">Cliente</th>
                <th className="px-4 py-3 text-sm font-medium text-gray-500">Estado</th>
                <th className="px-4 py-3 text-sm font-medium text-gray-500">Prioridad</th>
                <th className="px-4 py-3 text-sm font-medium text-gray-500">Fecha Limite</th>
                <th className="px-4 py-3 text-sm font-medium text-gray-500">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {processes.map(p => (
                <tr key={p.id} className="border-b border-gray-100 dark:border-dark-300 hover:bg-gray-50 dark:hover:bg-dark-300">
                  <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">{p.name}</td>
                  <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{areaLabels[p.area] || p.area}</td>
                  <td className="px-4 py-3 text-sm">
                    {p.client ? (
                      <Link to={`/clients/${p.clientId}`} className="text-brand-500 hover:text-brand-600">
                        {p.client.fullName}
                      </Link>
                    ) : '—'}
                  </td>
                  <td className="px-4 py-3">
                    {can('procesos', 'editar') && editingId === p.id ? (
                      <select
                        className="input py-1 text-xs"
                        value={p.status}
                        onChange={e => updateStatus(p.id, e.target.value)}
                        onBlur={() => setEditingId(null)}
                        autoFocus
                      >
                        {Object.entries(statusLabels).map(([v, { label }]) => (
                          <option key={v} value={v}>{label}</option>
                        ))}
                      </select>
                    ) : (
                      <button onClick={() => can('procesos', 'editar') && setEditingId(p.id)} disabled={!can('procesos', 'editar')}>
                        <span className={statusLabels[p.status]?.cls || 'badge-green'}>
                          {statusLabels[p.status]?.label || p.status}
                        </span>
                      </button>
                    )}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{p.priority}</td>
                  <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">
                    {p.dueDate ? new Date(p.dueDate).toLocaleDateString('es-CO') : '—'}
                  </td>
                  <td className="px-4 py-3">
                    {can('procesos', 'editar') && (
                      <button
                        onClick={() => updateStatus(p.id, 'COMPLETED')}
                        className="text-green-500 hover:text-green-700"
                        title="Marcar finalizado"
                      >
                        <HiOutlineCheckCircle className="h-5 w-5" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <ProcessModal
        open={showModal}
        onClose={() => setShowModal(false)}
        onCreated={load}
      />
    </div>
  );
}
