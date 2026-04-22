import { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import {
  HiOutlineSearch, HiOutlineRefresh, HiOutlineChevronLeft, HiOutlineChevronRight,
  HiOutlineDownload, HiOutlineEye,
} from 'react-icons/hi';
import { auditLogsService, AuditLogDto, AuditLogsFilter } from '../../services/audit-logs.service';
import Modal from '../../components/common/Modal';

const ACTIONS = [
  'CREATE', 'UPDATE', 'DELETE', 'LOGIN', 'LOGIN_FAILED',
  'MASTER_PASSWORD_USED', 'MASTER_PASSWORD_SET', 'MASTER_PASSWORD_CHANGED',
];
const ENTITY_TYPES = ['clients', 'processes', 'activities', 'documents', 'users', 'payments', 'settings', 'auth'];

const ACTION_BADGE: Record<string, string> = {
  CREATE: 'badge-green',
  UPDATE: 'badge-blue',
  DELETE: 'badge-red',
  LOGIN: 'badge-yellow',
  LOGIN_FAILED: 'badge-red',
  MASTER_PASSWORD_USED: 'badge-red',
  MASTER_PASSWORD_SET: 'badge-yellow',
  MASTER_PASSWORD_CHANGED: 'badge-yellow',
};

const ACTION_LABELS: Record<string, string> = {
  CREATE: 'Crear',
  UPDATE: 'Actualizar',
  DELETE: 'Eliminar',
  LOGIN: 'Login',
  LOGIN_FAILED: 'Login Fallido',
  MASTER_PASSWORD_USED: 'Maestra usada',
  MASTER_PASSWORD_SET: 'Maestra configurada',
  MASTER_PASSWORD_CHANGED: 'Maestra cambiada',
};

const ENTITY_LABELS: Record<string, string> = {
  clients: 'Clientes',
  processes: 'Procesos',
  activities: 'Actividades',
  documents: 'Documentos',
  users: 'Usuarios',
  payments: 'Pagos',
  settings: 'Configuración',
  auth: 'Autenticación',
};

const LIMIT = 20;

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<AuditLogDto[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [detailLog, setDetailLog] = useState<AuditLogDto | null>(null);
  const [exporting, setExporting] = useState(false);

  const [filters, setFilters] = useState<AuditLogsFilter>({
    action: '',
    entityType: '',
    dateFrom: '',
    dateTo: '',
  });

  const fetchLogs = useCallback(async (p: number, f: AuditLogsFilter) => {
    setLoading(true);
    try {
      const result = await auditLogsService.getAll({ ...f, page: p, limit: LIMIT });
      setLogs(result.data);
      setTotal(result.total);
    } catch {
      toast.error('Error cargando logs');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLogs(page, filters);
  }, [page, fetchLogs]);

  function handleSearch() {
    setPage(1);
    fetchLogs(1, filters);
  }

  function handleReset() {
    const empty: AuditLogsFilter = { action: '', entityType: '', dateFrom: '', dateTo: '' };
    setFilters(empty);
    setPage(1);
    fetchLogs(1, empty);
  }

  const totalPages = Math.max(1, Math.ceil(total / LIMIT));

  async function handleExportCSV() {
    setExporting(true);
    try {
      // Trae hasta 1000 registros con los filtros actuales
      const result = await auditLogsService.getAll({ ...filters, page: 1, limit: 1000 });
      const rows = result.data;
      const headers = ['Fecha', 'Usuario', 'Email', 'Acción', 'Módulo', 'Entidad', 'Entidad ID', 'IP', 'Estado', 'Detalles'];
      const escape = (v: any) => {
        const s = v == null ? '' : String(v);
        return `"${s.replace(/"/g, '""')}"`;
      };
      const lines = [
        headers.map(escape).join(','),
        ...rows.map(l => [
          formatDate(l.createdAt),
          l.userName ?? '',
          l.userEmail ?? '',
          ACTION_LABELS[l.action] ?? l.action,
          ENTITY_LABELS[l.entityType] ?? l.entityType,
          l.entityName ?? '',
          l.entityId ?? '',
          l.ipAddress ?? '',
          l.status ?? '',
          l.details ? JSON.stringify(l.details) : '',
        ].map(escape).join(',')),
      ];
      const csv = '﻿' + lines.join('\n'); // BOM para Excel
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `audit-logs-${new Date().toISOString().split('T')[0]}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success(`Exportados ${rows.length} registros`);
    } catch {
      toast.error('Error exportando');
    } finally {
      setExporting(false);
    }
  }

  function formatDate(iso: string) {
    const d = new Date(iso);
    return d.toLocaleString('es-CO', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Logs de Auditoría</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Registro de todas las acciones realizadas en el sistema
        </p>
      </div>

      {/* Filters */}
      <div className="card space-y-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-400">
              Acción
            </label>
            <select
              className="input"
              value={filters.action}
              onChange={(e) => setFilters({ ...filters, action: e.target.value })}
            >
              <option value="">Todas las acciones</option>
              {ACTIONS.map((a) => (
                <option key={a} value={a}>{ACTION_LABELS[a] ?? a}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-400">
              Módulo
            </label>
            <select
              className="input"
              value={filters.entityType}
              onChange={(e) => setFilters({ ...filters, entityType: e.target.value })}
            >
              <option value="">Todos los módulos</option>
              {ENTITY_TYPES.map((t) => (
                <option key={t} value={t}>{ENTITY_LABELS[t] ?? t}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-400">
              Desde
            </label>
            <input
              className="input"
              type="date"
              value={filters.dateFrom}
              onChange={(e) => setFilters({ ...filters, dateFrom: e.target.value })}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-gray-600 dark:text-gray-400">
              Hasta
            </label>
            <input
              className="input"
              type="date"
              value={filters.dateTo}
              onChange={(e) => setFilters({ ...filters, dateTo: e.target.value })}
            />
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button className="btn-primary flex items-center gap-2" onClick={handleSearch}>
            <HiOutlineSearch className="h-4 w-4" />
            Buscar
          </button>
          <button className="btn-secondary flex items-center gap-2" onClick={handleReset}>
            <HiOutlineRefresh className="h-4 w-4" />
            Limpiar
          </button>
          <button
            className="btn-secondary flex items-center gap-2 disabled:opacity-50"
            onClick={handleExportCSV}
            disabled={exporting || total === 0}
            title="Exporta hasta 1000 registros con los filtros actuales"
          >
            <HiOutlineDownload className="h-4 w-4" />
            {exporting ? 'Exportando...' : 'Exportar CSV'}
          </button>
          <span className="ml-auto text-sm text-gray-500 dark:text-gray-400">
            {total} registro{total !== 1 ? 's' : ''}
          </span>
        </div>
      </div>

      {/* Table */}
      <div className="card overflow-x-auto p-0">
        {loading ? (
          <div className="flex h-48 items-center justify-center text-gray-400">Cargando...</div>
        ) : logs.length === 0 ? (
          <div className="flex h-48 items-center justify-center text-gray-400">
            No hay registros
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="border-b border-gray-200 dark:border-dark-300 bg-gray-50 dark:bg-dark-200">
              <tr>
                <th className="px-5 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">
                  Fecha
                </th>
                <th className="px-5 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">
                  Usuario
                </th>
                <th className="px-5 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">
                  Acción
                </th>
                <th className="px-5 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">
                  Módulo
                </th>
                <th className="px-5 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">
                  Entidad
                </th>
                <th className="px-5 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">
                  IP
                </th>
                <th className="px-5 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">
                  Estado
                </th>
                <th className="px-5 py-3 text-center font-semibold text-gray-600 dark:text-gray-300">
                  Detalle
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-dark-300">
              {logs.map((log) => (
                <tr
                  key={log.id}
                  className="hover:bg-gray-50 dark:hover:bg-dark-200 transition-colors"
                >
                  <td className="whitespace-nowrap px-5 py-3 text-gray-600 dark:text-gray-300">
                    {formatDate(log.createdAt)}
                  </td>
                  <td className="px-5 py-3">
                    <div className="font-medium text-gray-900 dark:text-white">
                      {log.userName ?? log.userEmail ?? '—'}
                    </div>
                    {log.userName && log.userEmail && log.userName !== log.userEmail && (
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        {log.userEmail}
                      </div>
                    )}
                  </td>
                  <td className="px-5 py-3">
                    <span className={`badge ${ACTION_BADGE[log.action] ?? 'badge-yellow'}`}>
                      {ACTION_LABELS[log.action] ?? log.action}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-gray-600 dark:text-gray-300">
                    {ENTITY_LABELS[log.entityType] ?? log.entityType}
                  </td>
                  <td className="px-5 py-3 text-gray-600 dark:text-gray-300">
                    <div>{log.entityName ?? '—'}</div>
                    {log.entityId && (
                      <div className="text-xs text-gray-400 font-mono">{log.entityId}</div>
                    )}
                  </td>
                  <td className="px-5 py-3 font-mono text-xs text-gray-500 dark:text-gray-400">
                    {log.ipAddress ?? '—'}
                  </td>
                  <td className="px-5 py-3">
                    <span
                      className={`badge ${
                        log.status === 'SUCCESS' ? 'badge-green' : 'badge-red'
                      }`}
                    >
                      {log.status === 'SUCCESS' ? 'OK' : log.status}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-center">
                    {log.details ? (
                      <button
                        onClick={() => setDetailLog(log)}
                        className="rounded p-1 text-gray-500 hover:bg-gray-100 hover:text-brand-500 dark:hover:bg-dark-300"
                        title="Ver cambios"
                      >
                        <HiOutlineEye className="h-4 w-4" />
                      </button>
                    ) : (
                      <span className="text-gray-300">—</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Detail Modal */}
      <Modal
        open={!!detailLog}
        onClose={() => setDetailLog(null)}
        title="Detalle del registro"
        size="lg"
      >
        {detailLog && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Fecha</p>
                <p className="font-medium text-gray-900 dark:text-white">{formatDate(detailLog.createdAt)}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Usuario</p>
                <p className="font-medium text-gray-900 dark:text-white">
                  {detailLog.userName ?? detailLog.userEmail ?? '—'}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Acción</p>
                <span className={`badge ${ACTION_BADGE[detailLog.action] ?? 'badge-yellow'}`}>
                  {ACTION_LABELS[detailLog.action] ?? detailLog.action}
                </span>
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Módulo · Entidad</p>
                <p className="font-medium text-gray-900 dark:text-white">
                  {ENTITY_LABELS[detailLog.entityType] ?? detailLog.entityType}
                  {detailLog.entityName && ` · ${detailLog.entityName}`}
                </p>
                {detailLog.entityId && (
                  <p className="font-mono text-xs text-gray-400">{detailLog.entityId}</p>
                )}
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">IP</p>
                <p className="font-mono text-xs text-gray-600 dark:text-gray-300">
                  {detailLog.ipAddress ?? '—'}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">Estado</p>
                <span className={`badge ${detailLog.status === 'SUCCESS' ? 'badge-green' : 'badge-red'}`}>
                  {detailLog.status}
                </span>
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold uppercase text-gray-500 dark:text-gray-400">
                Payload / Cambios
              </p>
              <pre className="overflow-auto rounded-lg border border-gray-200 bg-gray-50 p-3 text-xs font-mono text-gray-800 dark:border-dark-300 dark:bg-dark-200 dark:text-gray-200 max-h-80">
                {JSON.stringify(detailLog.details, null, 2)}
              </pre>
            </div>

            <div className="flex justify-end">
              <button className="btn-secondary" onClick={() => setDetailLog(null)}>
                Cerrar
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Página {page} de {totalPages}
          </p>
          <div className="flex items-center gap-2">
            <button
              className="btn-secondary flex items-center gap-1 px-3 py-1.5 text-sm disabled:opacity-40"
              onClick={() => setPage((p) => p - 1)}
              disabled={page === 1}
            >
              <HiOutlineChevronLeft className="h-4 w-4" />
              Anterior
            </button>
            <button
              className="btn-secondary flex items-center gap-1 px-3 py-1.5 text-sm disabled:opacity-40"
              onClick={() => setPage((p) => p + 1)}
              disabled={page === totalPages}
            >
              Siguiente
              <HiOutlineChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
