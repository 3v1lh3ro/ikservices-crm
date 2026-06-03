import { useState, useEffect, useCallback } from 'react';
import { HiOutlinePlus, HiOutlineSearch, HiOutlinePencil, HiOutlineTrash } from 'react-icons/hi';
import { contractsService } from '../../services/contracts.service';
import ContractModal from '../../components/contracts/ContractModal';
import toast from 'react-hot-toast';
import { usePermissions } from '../../context/PermissionsContext';
import { useMasterPassword } from '../../context/MasterPasswordContext';

const typeLabels: Record<string, string> = {
  LABORAL_FIJO: 'Laboral fijo',
  LABORAL_INDEFINIDO: 'Laboral indefinido',
  OBRA_LABOR: 'Obra o labor',
  PRESTACION_SERVICIOS: 'Prestación servicios',
  MINISTERIO: 'Ministerio',
  CONTABLE: 'Contable',
};
const statusLabels: Record<string, { label: string; cls: string }> = {
  EN_ELABORACION: { label: 'En elaboración', cls: 'badge-yellow' },
  EN_REVISION: { label: 'En revisión', cls: 'badge-blue' },
  APROBADO: { label: 'Aprobado', cls: 'badge-blue' },
  FIRMADO_VIGENTE: { label: 'Firmado / Vigente', cls: 'badge-green' },
  POR_VENCER: { label: 'Por vencer', cls: 'badge-yellow' },
  VENCIDO_TERMINADO: { label: 'Vencido / Terminado', cls: 'badge-red' },
  RENOVADO: { label: 'Renovado', cls: 'badge-green' },
};

const fmtMoney = (v: any) =>
  v != null && v !== '' ? Number(v).toLocaleString('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }) : '—';
const fmtDate = (d: any) => (d ? new Date(d).toLocaleDateString('es-CO') : '—');

export default function ContractsListPage() {
  const { can } = usePermissions();
  const { requireMaster } = useMasterPassword();
  const [contracts, setContracts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editContract, setEditContract] = useState<any | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const result = await contractsService.getAll(1, 200);
      setContracts(result.data || []);
    } catch {
      toast.error('Error al cargar contratos');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const openCreate = () => { setEditContract(null); setShowModal(true); };
  const openEdit = (c: any) => { setEditContract(c); setShowModal(true); };
  const closeModal = () => { setShowModal(false); setEditContract(null); };

  const remove = async (c: any) => {
    if (!confirm(`¿Eliminar el contrato #${c.contractNumber ?? ''} (${c.contractorName})?`)) return;
    const token = await requireMaster('delete_contract', `Eliminar contrato de ${c.contractorName}`);
    if (!token) return;
    try {
      await contractsService.remove(c.id, token);
      setContracts(prev => prev.filter(x => x.id !== c.id));
      toast.success('Contrato eliminado');
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? 'Error al eliminar');
    }
  };

  const filtered = contracts.filter(c => {
    if (!search) return true;
    const s = search.toLowerCase();
    return (
      (c.contractorName || '').toLowerCase().includes(s) ||
      (c.contractingParty || '').toLowerCase().includes(s) ||
      (c.object || '').toLowerCase().includes(s) ||
      String(c.contractNumber || '').includes(s)
    );
  });

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Contratos</h1>
          <p className="text-gray-500 dark:text-gray-400">
            {contracts.length} contrato{contracts.length !== 1 ? 's' : ''} registrados
          </p>
        </div>
        {can('contratos', 'crear') && (
          <button onClick={openCreate} className="btn-primary flex items-center gap-2">
            <HiOutlinePlus className="h-5 w-5" /> Nuevo Contrato
          </button>
        )}
      </div>

      <div className="mb-5 relative">
        <HiOutlineSearch className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Buscar por contratista, contratante, objeto o número..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="input pl-10"
        />
      </div>

      <div className="card overflow-x-auto">
        {loading ? (
          <p className="py-8 text-center text-gray-500">Cargando...</p>
        ) : filtered.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-gray-500 dark:text-gray-400">
              {search ? 'Sin resultados' : 'No hay contratos registrados'}
            </p>
            {!search && can('contratos', 'crear') && (
              <button onClick={openCreate} className="btn-primary mt-4 text-sm">Crear primer contrato</button>
            )}
          </div>
        ) : (
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-gray-200 dark:border-dark-300">
                <th className="px-4 py-3 text-sm font-medium text-gray-500">N.º</th>
                <th className="px-4 py-3 text-sm font-medium text-gray-500">Tipo</th>
                <th className="px-4 py-3 text-sm font-medium text-gray-500">Contratista</th>
                <th className="px-4 py-3 text-sm font-medium text-gray-500">Contratante</th>
                <th className="px-4 py-3 text-sm font-medium text-gray-500">Valor</th>
                <th className="px-4 py-3 text-sm font-medium text-gray-500">Vigencia</th>
                <th className="px-4 py-3 text-sm font-medium text-gray-500">Estado</th>
                <th className="px-4 py-3 text-sm font-medium text-gray-500">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(c => (
                <tr key={c.id} className="border-b border-gray-100 dark:border-dark-300 hover:bg-gray-50 dark:hover:bg-dark-300">
                  <td className="px-4 py-3 text-sm font-medium text-gray-900 dark:text-white">#{c.contractNumber ?? '—'}</td>
                  <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{typeLabels[c.contractType] || c.contractType}</td>
                  <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">{c.contractorName}</td>
                  <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{c.contractingParty}</td>
                  <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">{fmtMoney(c.value)}</td>
                  <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-300">
                    {fmtDate(c.startDate)} → {fmtDate(c.endDate)}
                  </td>
                  <td className="px-4 py-3">
                    <span className={statusLabels[c.status]?.cls || 'badge-yellow'}>
                      {statusLabels[c.status]?.label || c.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {can('contratos', 'editar') && (
                        <button onClick={() => openEdit(c)} className="text-brand-500 hover:text-brand-600" title="Editar">
                          <HiOutlinePencil className="h-5 w-5" />
                        </button>
                      )}
                      {can('contratos', 'eliminar') && (
                        <button onClick={() => remove(c)} className="text-red-400 hover:text-red-600" title="Eliminar">
                          <HiOutlineTrash className="h-5 w-5" />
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

      <ContractModal open={showModal} onClose={closeModal} onSaved={load} contract={editContract} />
    </div>
  );
}
