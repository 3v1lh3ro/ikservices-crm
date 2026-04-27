import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { HiOutlinePlus, HiOutlineSearch } from 'react-icons/hi';
import toast from 'react-hot-toast';
import { crcReportsService, type CrcReport } from '../../services/crc-reports.service';
import { usePermissions } from '../../context/PermissionsContext';

export default function CrcReportsListPage() {
  const { can } = usePermissions();
  const [reports, setReports] = useState<CrcReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await crcReportsService.getAll(1, 100);
      setReports(result.data || []);
    } catch {
      toast.error('Error al cargar reportes CRC');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const filtered = reports.filter((r) => {
    const term = search.toLowerCase();
    if (!term) return true;
    return (
      (r.client?.companyName || '').toLowerCase().includes(term) ||
      (r.client?.fullName || '').toLowerCase().includes(term) ||
      (r.nit || '').includes(term) ||
      String(r.year).includes(term)
    );
  });

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Reportes CRC — Fibra Óptica
          </h1>
          <p className="text-gray-500 dark:text-gray-400">
            Mapas trimestrales de redes de transporte (Circular 161/2025)
          </p>
        </div>
        {can('reportes_crc', 'crear') && (
          <Link to="/crc-reports/new" className="btn-primary flex items-center gap-2">
            <HiOutlinePlus className="h-5 w-5" /> Nuevo Reporte
          </Link>
        )}
      </div>

      <div className="mb-5 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <HiOutlineSearch className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Buscar por cliente, NIT o año..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input pl-10"
          />
        </div>
      </div>

      <div className="card overflow-x-auto">
        {loading ? (
          <p className="py-8 text-center text-gray-500">Cargando...</p>
        ) : filtered.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-gray-500 dark:text-gray-400">
              {search ? 'Sin resultados' : 'Aún no hay reportes CRC. Crea el primero.'}
            </p>
            {!search && can('reportes_crc', 'crear') && (
              <Link to="/crc-reports/new" className="btn-primary mt-4 inline-flex text-sm">
                Crear primer reporte
              </Link>
            )}
          </div>
        ) : (
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-gray-200 dark:border-dark-300">
                <th className="px-4 py-3 text-sm font-medium text-gray-500">Cliente</th>
                <th className="px-4 py-3 text-sm font-medium text-gray-500">NIT</th>
                <th className="px-4 py-3 text-sm font-medium text-gray-500">Año</th>
                <th className="px-4 py-3 text-sm font-medium text-gray-500">Trimestre</th>
                <th className="px-4 py-3 text-sm font-medium text-gray-500">Nodos</th>
                <th className="px-4 py-3 text-sm font-medium text-gray-500">Enlaces</th>
                <th className="px-4 py-3 text-sm font-medium text-gray-500">Actualizado</th>
                <th className="px-4 py-3 text-sm font-medium text-gray-500">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((r) => (
                <tr
                  key={r.id}
                  className="border-b border-gray-100 dark:border-dark-300 hover:bg-gray-50 dark:hover:bg-dark-300"
                >
                  <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">
                    {r.client?.companyName || r.client?.fullName || '—'}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{r.nit}</td>
                  <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{r.year}</td>
                  <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">
                    Q{r.quarter}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">
                    {r.nodesCount ?? 0}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">
                    {r.linksCount ?? 0}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">
                    {new Date(r.updatedAt).toLocaleDateString('es-CO')}
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      to={`/crc-reports/${r.id}`}
                      className="text-sm font-medium text-brand-500 hover:text-brand-600"
                    >
                      Abrir →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
