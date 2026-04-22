import { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import {
  HiOutlinePlus, HiOutlineCash, HiOutlineExclamation,
  HiOutlineClock, HiOutlineCheckCircle, HiOutlineTrash, HiOutlineRefresh,
} from 'react-icons/hi';
import { paymentsService, Payment, CarteraEntry } from '../../services/payments.service';
import PaymentModal from '../../components/payments/PaymentModal';
import { useMasterPassword } from '../../context/MasterPasswordContext';
import { usePermissions } from '../../context/PermissionsContext';

const statusLabels: Record<string, { label: string; cls: string }> = {
  PENDING: { label: 'Pendiente', cls: 'badge-yellow' },
  PARTIAL: { label: 'Parcial', cls: 'badge-blue' },
  PAID: { label: 'Pagado', cls: 'badge-green' },
  OVERDUE: { label: 'En mora', cls: 'badge-red' },
  CANCELLED: { label: 'Cancelado', cls: 'badge-yellow' },
};

const carteraColor: Record<string, string> = {
  GREEN: 'bg-green-500',
  YELLOW: 'bg-yellow-500',
  RED: 'bg-red-500',
};

const carteraLabel: Record<string, string> = {
  GREEN: 'Al día',
  YELLOW: 'Próximo a vencer',
  RED: 'En mora',
};

function formatCOP(value: string | number): string {
  const num = typeof value === 'string' ? parseFloat(value) : value;
  return num.toLocaleString('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 });
}

export default function FinancesPage() {
  const { requireMaster } = useMasterPassword();
  const { can } = usePermissions();
  const [payments, setPayments] = useState<Payment[]>([]);
  const [cartera, setCartera] = useState<CarteraEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [filterStatus, setFilterStatus] = useState('');
  const [registering, setRegistering] = useState<string | null>(null);
  const [abonoAmount, setAbonoAmount] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [pRes, cRes] = await Promise.all([
        paymentsService.getAll({ status: filterStatus || undefined, page: 1 }),
        paymentsService.getCartera(),
      ]);
      setPayments(pRes.data);
      setCartera(cRes);
    } catch {
      toast.error('Error cargando pagos');
    } finally {
      setLoading(false);
    }
  }, [filterStatus]);

  useEffect(() => { load(); }, [load]);

  async function handleUpdateOverdue() {
    try {
      const { affected } = await paymentsService.updateOverdue();
      toast.success(`${affected} pago(s) marcados como vencidos`);
      load();
    } catch {
      toast.error('Error actualizando estados');
    }
  }

  async function handleRegistrar(id: string) {
    if (!abonoAmount || parseFloat(abonoAmount) <= 0) {
      return toast.error('Ingresa un monto válido');
    }
    try {
      await paymentsService.registerPayment(id, abonoAmount);
      toast.success('Abono registrado');
      setRegistering(null);
      setAbonoAmount('');
      load();
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? 'Error registrando abono');
    }
  }

  async function handleDelete(p: Payment) {
    if (!confirm(`¿Eliminar pago "${p.concept}" por ${formatCOP(p.amount)}?`)) return;
    const token = await requireMaster('delete_payment', `Eliminar pago: ${p.concept}`);
    if (!token) return;
    try {
      await paymentsService.remove(p.id, token);
      toast.success('Pago eliminado');
      load();
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? 'Error eliminando');
    }
  }

  // KPIs del top
  const totalPending = payments.reduce((s, p) => {
    if (p.status === 'PAID' || p.status === 'CANCELLED') return s;
    return s + (parseFloat(p.amount) - parseFloat(p.paidAmount ?? '0'));
  }, 0);
  const totalOverdue = payments
    .filter(p => p.status === 'OVERDUE')
    .reduce((s, p) => s + (parseFloat(p.amount) - parseFloat(p.paidAmount ?? '0')), 0);
  const totalPaid = payments.reduce((s, p) => s + parseFloat(p.paidAmount ?? '0'), 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Finanzas</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Control de pagos, facturación y cartera
          </p>
        </div>
        <div className="flex gap-2">
          {can('finanzas', 'editar') && (
            <button onClick={handleUpdateOverdue} className="btn-secondary flex items-center gap-2" title="Marca como OVERDUE los pagos cuyo vencimiento ya pasó">
              <HiOutlineRefresh className="h-5 w-5" /> Actualizar mora
            </button>
          )}
          {can('finanzas', 'crear') && (
            <button onClick={() => setShowModal(true)} className="btn-primary flex items-center gap-2">
              <HiOutlinePlus className="h-5 w-5" /> Nuevo pago
            </button>
          )}
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="card flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-yellow-100 text-yellow-600 dark:bg-yellow-500/20">
            <HiOutlineClock className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400">Total pendiente</p>
            <p className="text-xl font-bold text-gray-900 dark:text-white">{formatCOP(totalPending)}</p>
          </div>
        </div>
        <div className="card flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-100 text-red-600 dark:bg-red-500/20">
            <HiOutlineExclamation className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400">Total en mora</p>
            <p className="text-xl font-bold text-red-600 dark:text-red-400">{formatCOP(totalOverdue)}</p>
          </div>
        </div>
        <div className="card flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100 text-green-600 dark:bg-green-500/20">
            <HiOutlineCheckCircle className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-gray-500 dark:text-gray-400">Total cobrado</p>
            <p className="text-xl font-bold text-gray-900 dark:text-white">{formatCOP(totalPaid)}</p>
          </div>
        </div>
      </div>

      {/* Semáforo de cartera */}
      <div className="card">
        <div className="mb-3 flex items-center gap-2">
          <HiOutlineCash className="h-5 w-5 text-brand-500" />
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Semáforo de cartera</h2>
        </div>
        {cartera.length === 0 ? (
          <p className="py-6 text-center text-sm text-gray-400">Sin clientes con pagos pendientes</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-gray-200 dark:border-dark-300 text-left text-xs uppercase text-gray-500">
                <tr>
                  <th className="pb-2 pr-4">Estado</th>
                  <th className="pb-2 pr-4">Cliente</th>
                  <th className="pb-2 pr-4 text-right">Total pendiente</th>
                  <th className="pb-2 pr-4 text-right">En mora</th>
                  <th className="pb-2 pr-4">Próximo vencimiento</th>
                  <th className="pb-2 pr-4 text-center">Pagos</th>
                </tr>
              </thead>
              <tbody>
                {cartera.map(c => (
                  <tr key={c.clientId} className="border-b border-gray-100 dark:border-dark-300 last:border-0">
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-2">
                        <span className={`h-2.5 w-2.5 rounded-full ${carteraColor[c.status]}`} />
                        <span className="text-xs text-gray-600 dark:text-gray-400">{carteraLabel[c.status]}</span>
                      </div>
                    </td>
                    <td className="py-3 pr-4 font-medium text-gray-900 dark:text-white">{c.clientName}</td>
                    <td className="py-3 pr-4 text-right">{formatCOP(c.totalPending)}</td>
                    <td className={`py-3 pr-4 text-right ${c.totalOverdue > 0 ? 'text-red-600 dark:text-red-400 font-medium' : 'text-gray-400'}`}>
                      {c.totalOverdue > 0 ? formatCOP(c.totalOverdue) : '—'}
                    </td>
                    <td className="py-3 pr-4 text-gray-600 dark:text-gray-300">
                      {c.nextDueDate ? new Date(c.nextDueDate).toLocaleDateString('es-CO') : '—'}
                    </td>
                    <td className="py-3 pr-4 text-center text-gray-600 dark:text-gray-300">{c.paymentsCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Filtros */}
      <div className="flex gap-2">
        <select className="input w-48" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="">Todos los estados</option>
          {Object.entries(statusLabels).map(([v, { label }]) => (
            <option key={v} value={v}>{label}</option>
          ))}
        </select>
      </div>

      {/* Tabla de pagos */}
      <div className="card overflow-x-auto p-0">
        {loading ? (
          <div className="flex h-40 items-center justify-center text-gray-400">Cargando...</div>
        ) : payments.length === 0 ? (
          <div className="flex h-40 items-center justify-center text-gray-400">No hay pagos registrados</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-dark-200 text-left text-xs font-semibold uppercase text-gray-600 dark:text-gray-300">
              <tr>
                <th className="px-4 py-3">Concepto</th>
                <th className="px-4 py-3">Cliente</th>
                <th className="px-4 py-3 text-right">Monto</th>
                <th className="px-4 py-3 text-right">Pagado</th>
                <th className="px-4 py-3">Vencimiento</th>
                <th className="px-4 py-3">Estado</th>
                <th className="px-4 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-dark-300">
              {payments.map(p => (
                <tr key={p.id} className="hover:bg-gray-50 dark:hover:bg-dark-200 transition-colors">
                  <td className="px-4 py-3">
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">{p.concept}</p>
                      {p.process?.name && <p className="text-xs text-gray-500 dark:text-gray-400">{p.process.name}</p>}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-300">{p.client?.fullName ?? '—'}</td>
                  <td className="px-4 py-3 text-right font-medium text-gray-900 dark:text-white">{formatCOP(p.amount)}</td>
                  <td className="px-4 py-3 text-right text-gray-600 dark:text-gray-300">{formatCOP(p.paidAmount)}</td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                    {new Date(p.dueDate).toLocaleDateString('es-CO')}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`badge ${statusLabels[p.status]?.cls ?? 'badge-yellow'}`}>
                      {statusLabels[p.status]?.label ?? p.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      {can('finanzas', 'editar') && p.status !== 'PAID' && p.status !== 'CANCELLED' && (
                        registering === p.id ? (
                          <div className="flex items-center gap-1">
                            <input
                              type="number"
                              className="input h-8 w-24 py-1 text-xs"
                              placeholder="Monto"
                              value={abonoAmount}
                              onChange={e => setAbonoAmount(e.target.value)}
                              autoFocus
                            />
                            <button onClick={() => handleRegistrar(p.id)} className="rounded bg-brand-500 px-2 py-1 text-xs text-white hover:bg-brand-600">OK</button>
                            <button onClick={() => { setRegistering(null); setAbonoAmount(''); }} className="text-xs text-gray-400">×</button>
                          </div>
                        ) : (
                          <button onClick={() => { setRegistering(p.id); setAbonoAmount(''); }} className="rounded p-1.5 text-brand-500 hover:bg-brand-50 dark:hover:bg-brand-500/10" title="Registrar abono">
                            <HiOutlineCash className="h-4 w-4" />
                          </button>
                        )
                      )}
                      {can('finanzas', 'eliminar') && (
                        <button onClick={() => handleDelete(p)} className="rounded p-1.5 text-red-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20" title="Eliminar">
                          <HiOutlineTrash className="h-4 w-4" />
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

      <PaymentModal
        open={showModal}
        onClose={() => setShowModal(false)}
        onCreated={load}
      />
    </div>
  );
}
