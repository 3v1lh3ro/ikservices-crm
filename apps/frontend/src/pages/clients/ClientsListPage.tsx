import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { HiOutlinePlus, HiOutlineSearch, HiOutlineDownload } from 'react-icons/hi';
import { clientsService } from '../../services/clients.service';
import ClientModal from '../../components/clients/ClientModal';
import toast from 'react-hot-toast';
import { usePermissions } from '../../context/PermissionsContext';

const trafficLightColors: Record<string, string> = {
  GREEN: 'bg-green-500', YELLOW: 'bg-yellow-500', RED: 'bg-red-500', BLUE: 'bg-blue-500',
};
const clientTypeLabels: Record<string, string> = {
  ISP: 'ISP',
  CLIENTE_ACTIVO: 'Activo',
  CLIENTE_EN_PROCESO: 'En Proceso',
  CLIENTE_POTENCIAL: 'Potencial',
  CLIENTE_INACTIVO: 'Inactivo',
  CLIENTE_MOROSO: 'Moroso',
  CLIENTE_CORPORATIVO: 'Corporativo',
  CLIENTE_ALIADO: 'Aliado',
  CLIENTE_GUBERNAMENTAL: 'Gubernamental',
  CLIENTE_INTERNACIONAL: 'Internacional',
  PROSPECTO_FRIO: 'Prospecto Frío',
  CLIENTE_SUSPENDIDO: 'Suspendido',
  CLIENTE_PERDIDO: 'Perdido',
  REFERIDO: 'Referido',
};
const classificationLabels: Record<string, { label: string; cls: string }> = {
  ACTIVE: { label: 'Activo', cls: 'badge-green' },
  INACTIVE: { label: 'Inactivo', cls: 'badge-yellow' },
  DELINQUENT: { label: 'Moroso', cls: 'badge-red' },
  PROSPECT_HOT: { label: 'Prospecto Caliente', cls: 'badge-red' },
  PROSPECT_WARM: { label: 'Prospecto Tibio', cls: 'badge-yellow' },
  PROSPECT_COLD: { label: 'Prospecto Frio', cls: 'badge-blue' },
  VIP: { label: 'VIP', cls: 'badge-green' },
};
const commercialStatusLabels: Record<string, string> = {
  NO_CONTRATADO: 'No contratado',
  COTIZADO: 'Cotizado',
  EN_SEGUIMIENTO: 'En seguimiento',
  PERDIDO: 'Perdido',
  CONTRATADO: 'Contratado',
};
const commercialAreaLabels: Record<string, string> = {
  MINTIC: 'Ministerio', COMMERCIAL: 'Comercial', ACCOUNTING: 'Contable', LEGAL: 'Jurídico',
};

// Exportar a archivo plano (CSV compatible con Excel)
function exportClientsToCsv(rows: any[]) {
  const headers = [
    'Nombre', 'Tipo', 'Estado comercial', 'Área de interés', 'Email', 'Teléfono',
    'Ciudad', 'Departamento', 'Documento', 'NIT', 'Comercial', 'Observación',
  ];
  const esc = (v: any) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const lines = rows.map(c => [
    c.fullName, clientTypeLabels[c.clientType] || c.clientType,
    commercialStatusLabels[c.commercialStatus] || '', commercialAreaLabels[c.commercialArea] || '',
    c.email, c.phone, c.city, c.department, c.documentNumber, c.nit || '',
    c.commercialName || '', c.commercialNotes || '',
  ].map(esc).join(';'));
  // BOM para que Excel reconozca UTF-8 (tildes/ñ)
  const csv = '﻿' + [headers.map(esc).join(';'), ...lines].join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `clientes_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function ClientsListPage() {
  const { can } = usePermissions();
  const [clients, setClients] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editClient, setEditClient] = useState<any | null>(null);
  const [filterType, setFilterType] = useState('');
  const [filterCommercial, setFilterCommercial] = useState('');

  const openCreate = () => { setEditClient(null); setShowModal(true); };
  const openEdit = (c: any) => { setEditClient(c); setShowModal(true); };
  const closeModal = () => { setShowModal(false); setEditClient(null); };

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await clientsService.getAll(1, 100);
      setClients(result.data || []);
    } catch {
      toast.error('Error al cargar clientes');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const filtered = clients.filter(c => {
    const matchSearch = !search ||
      c.fullName.toLowerCase().includes(search.toLowerCase()) ||
      c.email.toLowerCase().includes(search.toLowerCase()) ||
      (c.documentNumber || '').includes(search);
    const matchType = !filterType || c.clientType === filterType;
    const matchCommercial = !filterCommercial || c.commercialStatus === filterCommercial;
    return matchSearch && matchType && matchCommercial;
  });

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Clientes</h1>
          <p className="text-gray-500 dark:text-gray-400">
            {clients.length} cliente{clients.length !== 1 ? 's' : ''} registrados
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => filtered.length ? exportClientsToCsv(filtered) : toast.error('No hay clientes para exportar')}
            className="btn-secondary flex items-center gap-2"
            title="Exportar a Excel (CSV)"
          >
            <HiOutlineDownload className="h-5 w-5" /> Exportar
          </button>
          {can('clientes', 'crear') && (
            <button onClick={openCreate} className="btn-primary flex items-center gap-2">
              <HiOutlinePlus className="h-5 w-5" /> Nuevo Cliente
            </button>
          )}
        </div>
      </div>

      {/* Filtros */}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <HiOutlineSearch className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Buscar por nombre, email o documento..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="input pl-10"
          />
        </div>
        <select
          className="input w-full sm:w-52"
          value={filterType}
          onChange={e => setFilterType(e.target.value)}
        >
          <option value="">Todos los tipos</option>
          {Object.entries(clientTypeLabels).map(([v, l]) => (
            <option key={v} value={v}>{l}</option>
          ))}
        </select>
        <select
          className="input w-full sm:w-52"
          value={filterCommercial}
          onChange={e => setFilterCommercial(e.target.value)}
          title="Estado comercial"
        >
          <option value="">Estado comercial: todos</option>
          {Object.entries(commercialStatusLabels).map(([v, l]) => (
            <option key={v} value={v}>{l}</option>
          ))}
        </select>
      </div>

      <div className="card overflow-x-auto">
        {loading ? (
          <p className="py-8 text-center text-gray-500">Cargando...</p>
        ) : filtered.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-gray-500 dark:text-gray-400">
              {search || filterType ? 'Sin resultados para tu busqueda' : 'No hay clientes registrados'}
            </p>
            {!search && !filterType && can('clientes', 'crear') && (
              <button onClick={openCreate} className="btn-primary mt-4 text-sm">
                Crear primer cliente
              </button>
            )}
          </div>
        ) : (
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-gray-200 dark:border-dark-300">
                <th className="px-4 py-3 text-sm font-medium text-gray-500">Estado</th>
                <th className="px-4 py-3 text-sm font-medium text-gray-500">Nombre</th>
                <th className="px-4 py-3 text-sm font-medium text-gray-500">Tipo</th>
                <th className="px-4 py-3 text-sm font-medium text-gray-500">Email</th>
                <th className="px-4 py-3 text-sm font-medium text-gray-500">Telefono</th>
                <th className="px-4 py-3 text-sm font-medium text-gray-500">Ciudad</th>
                <th className="px-4 py-3 text-sm font-medium text-gray-500">Clasificacion</th>
                <th className="px-4 py-3 text-sm font-medium text-gray-500">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(c => (
                <tr key={c.id} className="border-b border-gray-100 dark:border-dark-300 hover:bg-gray-50 dark:hover:bg-dark-300">
                  <td className="px-4 py-3">
                    <span className={`inline-block h-3 w-3 rounded-full ${trafficLightColors[c.trafficLight] || 'bg-gray-400'}`} />
                  </td>
                  <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">
                    {c.fullName}
                    {c.commercialStatus && (
                      <span className="ml-2 inline-block rounded bg-gray-100 px-1.5 py-0.5 text-[10px] font-medium text-gray-500 dark:bg-dark-300 dark:text-gray-400">
                        {commercialStatusLabels[c.commercialStatus]}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">
                    {clientTypeLabels[c.clientType] || c.clientType}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{c.email}</td>
                  <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{c.phone}</td>
                  <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{c.city}</td>
                  <td className="px-4 py-3">
                    <span className={classificationLabels[c.classification]?.cls || 'badge-yellow'}>
                      {classificationLabels[c.classification]?.label || c.classification}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Link to={`/clients/${c.id}`} className="text-sm font-medium text-brand-500 hover:text-brand-600">
                        Ver detalle →
                      </Link>
                      {can('clientes', 'editar') && (
                        <button onClick={() => openEdit(c)} className="text-sm font-medium text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200">
                          Editar
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <ClientModal
        open={showModal}
        onClose={closeModal}
        onCreated={load}
        client={editClient}
      />
    </div>
  );
}
