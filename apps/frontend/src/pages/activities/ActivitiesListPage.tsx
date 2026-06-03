import { useState, useEffect, useCallback } from 'react';
import { HiOutlinePlus } from 'react-icons/hi';
import api from '../../services/api';
import ActivityModal from '../../components/activities/ActivityModal';
import toast from 'react-hot-toast';
import { usePermissions } from '../../context/PermissionsContext';

const statusLabels: Record<string, { label: string; cls: string }> = {
  PENDING: { label: 'Pendiente', cls: 'badge-yellow' },
  IN_PROGRESS: { label: 'En Progreso', cls: 'badge-blue' },
  WAITING_CLIENT: { label: 'Esperando Cliente', cls: 'badge-yellow' },
  IN_REVIEW: { label: 'En Revision', cls: 'badge-blue' },
  COMPLETED: { label: 'Completada', cls: 'badge-green' },
  OVERDUE: { label: 'Vencida', cls: 'badge-red' },
};
const areaLabels: Record<string, string> = {
  MINTIC: 'MinTIC', ACCOUNTING: 'Contable',
  LEGAL: 'Juridico', COMMERCIAL: 'Comercial', TECHNICAL: 'Tecnico',
};

export default function ActivitiesListPage() {
  const { can } = usePermissions();
  const [activities, setActivities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/activities');
      setActivities(data.data || []);
    } catch {
      toast.error('Error al cargar actividades');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const updateStatus = async (id: string, status: string) => {
    try {
      await api.put(`/activities/${id}`, { status });
      setActivities(prev => prev.map(a => a.id === id ? { ...a, status } : a));
      setEditingId(null);
      toast.success('Estado actualizado');
    } catch { toast.error('Error al actualizar'); }
  };

  const updateProgress = async (id: string, progressPercent: number) => {
    try {
      await api.put(`/activities/${id}`, { progressPercent });
      setActivities(prev => prev.map(a => a.id === id ? { ...a, progressPercent } : a));
    } catch { /* silent */ }
  };

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Actividades</h1>
          <p className="text-gray-500 dark:text-gray-400">Gestion de actividades y tareas</p>
        </div>
        {can('actividades', 'crear') && (
          <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
            <HiOutlinePlus className="h-5 w-5" /> Nueva Actividad
          </button>
        )}
      </div>

      <div className="card overflow-x-auto">
        {loading ? (
          <p className="py-8 text-center text-gray-500">Cargando...</p>
        ) : activities.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-gray-500 dark:text-gray-400">No hay actividades registradas</p>
            {can('actividades', 'crear') && (
              <button onClick={() => setShowModal(true)} className="btn-primary mt-4 text-sm">
                Crear primera actividad
              </button>
            )}
          </div>
        ) : (
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-gray-200 dark:border-dark-300">
                <th className="px-4 py-3 text-sm font-medium text-gray-500">Actividad</th>
                <th className="px-4 py-3 text-sm font-medium text-gray-500">Area</th>
                <th className="px-4 py-3 text-sm font-medium text-gray-500">Responsable</th>
                <th className="px-4 py-3 text-sm font-medium text-gray-500">Estado</th>
                <th className="px-4 py-3 text-sm font-medium text-gray-500">Avance</th>
                <th className="px-4 py-3 text-sm font-medium text-gray-500">Trimestre</th>
                <th className="px-4 py-3 text-sm font-medium text-gray-500">Fecha Limite</th>
              </tr>
            </thead>
            <tbody>
              {activities.map(a => (
                <tr key={a.id} className="border-b border-gray-100 dark:border-dark-300 hover:bg-gray-50 dark:hover:bg-dark-300">
                  <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">{a.name}</td>
                  <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{areaLabels[a.area] || a.area}</td>
                  <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">
                    {a.assignedTo ? `${a.assignedTo.firstName} ${a.assignedTo.lastName}` : '—'}
                  </td>
                  <td className="px-4 py-3">
                    {can('actividades', 'editar') && editingId === a.id ? (
                      <select
                        className="input py-1 text-xs"
                        value={a.status}
                        onChange={e => updateStatus(a.id, e.target.value)}
                        onBlur={() => setEditingId(null)}
                        autoFocus
                      >
                        {Object.entries(statusLabels).map(([v, { label }]) => (
                          <option key={v} value={v}>{label}</option>
                        ))}
                      </select>
                    ) : (
                      <button
                        onClick={() => can('actividades', 'editar') && setEditingId(a.id)}
                        disabled={!can('actividades', 'editar')}
                        className={!can('actividades', 'editar') ? 'cursor-not-allowed' : ''}
                      >
                        <span className={statusLabels[a.status]?.cls || 'badge-yellow'}>
                          {statusLabels[a.status]?.label || a.status}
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
                        onChange={e => updateProgress(a.id, Number(e.target.value))}
                        disabled={!can('actividades', 'editar')}
                        className="h-1.5 w-20 accent-brand-500 disabled:cursor-not-allowed disabled:opacity-50"
                      />
                      <span className="text-xs text-gray-500">{a.progressPercent}%</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    {a.reportingQuarter ? (
                      <span className="badge-blue">{a.reportingQuarter}</span>
                    ) : (
                      <span className="text-sm text-gray-400">—</span>
                    )}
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

      <ActivityModal
        open={showModal}
        onClose={() => setShowModal(false)}
        onCreated={load}
      />
    </div>
  );
}
