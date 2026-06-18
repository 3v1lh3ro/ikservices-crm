import { useState, useEffect, useCallback, useRef } from 'react';
import {
  HiOutlineTrash, HiOutlineEye, HiOutlineUpload, HiOutlineDownload, HiOutlineRefresh,
} from 'react-icons/hi';
import Modal from '../../components/common/Modal';
import toast from 'react-hot-toast';
import { usePermissions } from '../../context/PermissionsContext';
import {
  electronicInvoicesService as svc,
  ElectronicInvoice, InvoiceSummary,
} from '../../services/electronicInvoices.service';

const money = (v: string | number) =>
  new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 })
    .format(Number(v) || 0);
const fmtDate = (d: any) => (d ? new Date(d).toLocaleDateString('es-CO') : '—');
const DOC_BADGE: Record<string, { label: string; cls: string }> = {
  INVOICE: { label: 'Factura', cls: 'badge-blue' },
  CREDIT_NOTE: { label: 'Nota crédito', cls: 'badge-yellow' },
  DEBIT_NOTE: { label: 'Nota débito', cls: 'badge-green' },
};

export default function ElectronicInvoicesPage() {
  const { can } = usePermissions();
  const [direction, setDirection] = useState<'RECEIVED' | 'SENT'>('RECEIVED');
  const [items, setItems] = useState<ElectronicInvoice[]>([]);
  const [summary, setSummary] = useState<InvoiceSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [search, setSearch] = useState('');

  const [detail, setDetail] = useState<ElectronicInvoice | null>(null);
  const [importOpen, setImportOpen] = useState(false);
  const [portalOpen, setPortalOpen] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const filters = { direction, from: from || undefined, to: to || undefined, search: search || undefined };
      const [list, sum] = await Promise.all([
        svc.getAll({ ...filters, limit: 200 }),
        svc.getSummary(filters),
      ]);
      setItems(list.data || []);
      setSummary(sum);
    } catch {
      toast.error('Error al cargar facturas electrónicas');
    } finally {
      setLoading(false);
    }
  }, [direction, from, to, search]);
  useEffect(() => { load(); }, [load]);

  const openDetail = async (inv: ElectronicInvoice) => {
    try { setDetail(await svc.getById(inv.id)); }
    catch { toast.error('No se pudo abrir el detalle'); }
  };

  const remove = async (inv: ElectronicInvoice) => {
    if (!confirm(`¿Eliminar la factura ${inv.number}?`)) return;
    try {
      await svc.remove(inv.id);
      setItems(p => p.filter(x => x.id !== inv.id));
      toast.success('Factura eliminada');
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? 'Error al eliminar');
    }
  };

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Recepción FE</h1>
          <p className="text-gray-500 dark:text-gray-400">
            Facturas electrónicas (DIAN) recibidas y enviadas
          </p>
        </div>
        {can('finanzas', 'crear') && (
          <div className="flex gap-2">
            <button onClick={() => setPortalOpen(true)} className="btn-primary flex items-center gap-2">
              <HiOutlineDownload className="h-5 w-5" /> Descargar del portal DIAN
            </button>
            <button onClick={() => setImportOpen(true)} className="btn-secondary flex items-center gap-2">
              <HiOutlineUpload className="h-5 w-5" /> Importar XML
            </button>
          </div>
        )}
      </div>

      {/* Recibidos / Enviados */}
      <div className="mb-4 flex gap-2">
        {([['RECEIVED', 'Recibidos'], ['SENT', 'Enviados']] as const).map(([v, l]) => (
          <button
            key={v}
            onClick={() => setDirection(v)}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
              direction === v
                ? 'bg-brand-500 text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-dark-300 dark:text-gray-300'
            }`}
          >
            {l}
          </button>
        ))}
      </div>

      {/* Tarjetas de totales */}
      <div className="mb-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="card"><p className="text-xs text-gray-500">Documentos</p><p className="text-xl font-bold text-gray-900 dark:text-white">{summary?.count ?? 0}</p></div>
        <div className="card"><p className="text-xs text-gray-500">Subtotal</p><p className="text-xl font-bold text-gray-900 dark:text-white">{money(summary?.subtotal ?? 0)}</p></div>
        <div className="card"><p className="text-xs text-gray-500">IVA</p><p className="text-xl font-bold text-gray-900 dark:text-white">{money(summary?.iva ?? 0)}</p></div>
        <div className="card"><p className="text-xs text-gray-500">Total</p><p className="text-xl font-bold text-brand-500">{money(summary?.total ?? 0)}</p></div>
      </div>

      {/* Filtros */}
      <div className="card mb-4 flex flex-wrap items-end gap-3">
        <div>
          <label className="mb-1 block text-xs font-medium text-gray-500">Desde</label>
          <input type="date" className="input" value={from} onChange={e => setFrom(e.target.value)} />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-gray-500">Hasta</label>
          <input type="date" className="input" value={to} onChange={e => setTo(e.target.value)} />
        </div>
        <div className="flex-1 min-w-[200px]">
          <label className="mb-1 block text-xs font-medium text-gray-500">Buscar (número, NIT, razón social, CUFE)</label>
          <input className="input" value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar..." />
        </div>
        <button onClick={load} className="btn-secondary flex items-center gap-2"><HiOutlineRefresh className="h-5 w-5" /> Actualizar</button>
      </div>

      <div className="card overflow-x-auto">
        {loading ? <p className="py-8 text-center text-gray-500">Cargando...</p>
          : items.length === 0 ? <p className="py-12 text-center text-gray-500">No hay documentos. Importa XML o descarga del portal DIAN.</p>
          : (
          <table className="w-full text-left">
            <thead><tr className="border-b border-gray-200 dark:border-dark-300">
              <th className="px-3 py-3 text-sm font-medium text-gray-500">Fecha</th>
              <th className="px-3 py-3 text-sm font-medium text-gray-500">Tipo</th>
              <th className="px-3 py-3 text-sm font-medium text-gray-500">Número</th>
              <th className="px-3 py-3 text-sm font-medium text-gray-500">{direction === 'RECEIVED' ? 'Emisor' : 'Comprador'}</th>
              <th className="px-3 py-3 text-right text-sm font-medium text-gray-500">IVA</th>
              <th className="px-3 py-3 text-right text-sm font-medium text-gray-500">Total</th>
              <th className="px-3 py-3 text-sm font-medium text-gray-500">Acciones</th>
            </tr></thead>
            <tbody>
              {items.map(inv => {
                const party = direction === 'RECEIVED'
                  ? { name: inv.issuerName, nit: inv.issuerNit }
                  : { name: inv.buyerName, nit: inv.buyerNit };
                return (
                  <tr key={inv.id} className="border-b border-gray-100 dark:border-dark-300 hover:bg-gray-50 dark:hover:bg-dark-300">
                    <td className="px-3 py-3 text-sm text-gray-600 dark:text-gray-300">{fmtDate(inv.issueDate)}</td>
                    <td className="px-3 py-3"><span className={DOC_BADGE[inv.documentType]?.cls || 'badge-blue'}>{DOC_BADGE[inv.documentType]?.label || inv.documentType}</span></td>
                    <td className="px-3 py-3 text-sm font-medium text-gray-900 dark:text-white">{inv.number}</td>
                    <td className="px-3 py-3 text-sm text-gray-600 dark:text-gray-300">
                      <div className="font-medium text-gray-800 dark:text-gray-200">{party.name}</div>
                      <div className="text-xs text-gray-400">NIT {party.nit}</div>
                    </td>
                    <td className="px-3 py-3 text-right text-sm text-gray-600 dark:text-gray-300">{money(inv.iva)}</td>
                    <td className="px-3 py-3 text-right text-sm font-semibold text-gray-900 dark:text-white">{money(inv.total)}</td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-3">
                        <button onClick={() => openDetail(inv)} className="text-brand-500 hover:text-brand-600"><HiOutlineEye className="h-5 w-5" /></button>
                        {can('finanzas', 'eliminar') && <button onClick={() => remove(inv)} className="text-red-400 hover:text-red-600"><HiOutlineTrash className="h-5 w-5" /></button>}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {detail && <DetailModal invoice={detail} onClose={() => setDetail(null)} />}
      {importOpen && <ImportModal direction={direction} onClose={() => setImportOpen(false)} onDone={() => { setImportOpen(false); load(); }} />}
      {portalOpen && <PortalModal direction={direction} from={from} to={to} onClose={() => setPortalOpen(false)} onDone={() => { setPortalOpen(false); load(); }} />}
    </div>
  );
}

/* ---------- Detalle ---------- */
function DetailModal({ invoice, onClose }: { invoice: ElectronicInvoice; onClose: () => void }) {
  return (
    <Modal open onClose={onClose} title={`${invoice.number} · ${invoice.issuerName}`} size="xl">
      <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
        <Info label="CUFE/CUDE" value={invoice.cufe} mono />
        <Info label="Fecha" value={fmtDate(invoice.issueDate)} />
        <Info label="Emisor" value={`${invoice.issuerName} (${invoice.issuerNit})`} />
        <Info label="Comprador" value={`${invoice.buyerName} (${invoice.buyerNit})`} />
        <Info label="Subtotal" value={money(invoice.subtotal)} />
        <Info label="IVA" value={money(invoice.iva)} />
        <Info label="INC" value={money(invoice.inc)} />
        <Info label="Total" value={money(invoice.total)} />
        <Info label="Forma de pago" value={invoice.paymentMeans === 'CONTADO' ? 'Contado' : invoice.paymentMeans === 'CREDITO' ? 'Crédito' : '—'} />
      </div>

      <h4 className="mb-2 mt-5 text-sm font-semibold text-gray-700 dark:text-gray-300">Detalle ({invoice.lines?.length ?? 0} líneas)</h4>
      <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-dark-300">
        <table className="w-full text-left text-sm">
          <thead className="bg-gray-50 dark:bg-dark-300"><tr>
            <th className="px-3 py-2 text-xs font-medium text-gray-500">#</th>
            <th className="px-3 py-2 text-xs font-medium text-gray-500">Descripción</th>
            <th className="px-3 py-2 text-right text-xs font-medium text-gray-500">Cant.</th>
            <th className="px-3 py-2 text-right text-xs font-medium text-gray-500">Precio</th>
            <th className="px-3 py-2 text-right text-xs font-medium text-gray-500">IVA</th>
            <th className="px-3 py-2 text-right text-xs font-medium text-gray-500">Total</th>
          </tr></thead>
          <tbody>
            {(invoice.lines || []).map(l => (
              <tr key={l.id} className="border-t border-gray-100 dark:border-dark-300">
                <td className="px-3 py-2 text-gray-500">{l.lineNumber}</td>
                <td className="px-3 py-2 text-gray-700 dark:text-gray-300">{l.description}</td>
                <td className="px-3 py-2 text-right text-gray-600">{Number(l.quantity)}</td>
                <td className="px-3 py-2 text-right text-gray-600">{money(l.unitPrice)}</td>
                <td className="px-3 py-2 text-right text-gray-600">{money(l.iva)}</td>
                <td className="px-3 py-2 text-right font-medium text-gray-900 dark:text-white">{money(l.lineTotal)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex justify-end pt-4"><button onClick={onClose} className="btn-secondary">Cerrar</button></div>
    </Modal>
  );
}
function Info({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div>
      <p className="text-xs text-gray-400">{label}</p>
      <p className={`text-gray-800 dark:text-gray-200 ${mono ? 'break-all font-mono text-xs' : ''}`}>{value}</p>
    </div>
  );
}

/* ---------- Importar XML ---------- */
function ImportModal({ direction, onClose, onDone }: { direction: 'RECEIVED' | 'SENT'; onClose: () => void; onDone: () => void }) {
  const [dir, setDir] = useState(direction);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const submit = async () => {
    const files = Array.from(fileRef.current?.files || []);
    if (files.length === 0) { toast.error('Selecciona al menos un XML'); return; }
    setBusy(true);
    try {
      const r = await svc.importXml(files, dir);
      toast.success(`Importadas: ${r.imported} · Duplicadas: ${r.duplicated}${r.failed.length ? ` · Fallidas: ${r.failed.length}` : ''}`);
      if (r.failed.length) r.failed.slice(0, 3).forEach(f => toast.error(`${f.file}: ${f.reason}`));
      onDone();
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? 'Error al importar');
    } finally { setBusy(false); }
  };

  return (
    <Modal open onClose={onClose} title="Importar XML de facturas electrónicas" size="md">
      <div className="space-y-4">
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Tipo</label>
          <select className="input" value={dir} onChange={e => setDir(e.target.value as any)}>
            <option value="RECEIVED">Recibidos</option>
            <option value="SENT">Enviados</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Archivos XML</label>
          <input ref={fileRef} type="file" accept=".xml" multiple className="input" />
          <p className="mt-1 text-xs text-gray-400">Puedes seleccionar varios. Reimportar no duplica (se controla por CUFE).</p>
        </div>
        <div className="flex justify-end gap-3 pt-2">
          <button onClick={onClose} className="btn-secondary">Cancelar</button>
          <button onClick={submit} disabled={busy} className="btn-primary disabled:opacity-50">{busy ? 'Importando...' : 'Importar'}</button>
        </div>
      </div>
    </Modal>
  );
}

/* ---------- Descargar del portal DIAN ---------- */
function PortalModal({ direction, from, to, onClose, onDone }: {
  direction: 'RECEIVED' | 'SENT'; from: string; to: string; onClose: () => void; onDone: () => void;
}) {
  const [link, setLink] = useState('');
  const [dir, setDir] = useState(direction);
  const [dFrom, setDFrom] = useState(from);
  const [dTo, setDTo] = useState(to);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (!/catalogo-vpfe\.dian\.gov\.co\/User\/AuthToken/i.test(link)) {
      toast.error('Pega el enlace de la DIAN (…/User/AuthToken?…)');
      return;
    }
    setBusy(true);
    try {
      const r = await svc.syncPortal({ link: link.trim(), direction: dir, from: dFrom || undefined, to: dTo || undefined });
      toast.success(`Descargadas: ${r.imported} · Duplicadas: ${r.duplicated}`);
      onDone();
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? 'Error al descargar del portal');
    } finally { setBusy(false); }
  };

  return (
    <Modal open onClose={onClose} title="Descargar del portal DIAN" size="md">
      <div className="space-y-4">
        <div className="rounded-lg bg-blue-50 p-3 text-xs text-blue-700 dark:bg-blue-900/20 dark:text-blue-300">
          1. Ingresa el NIT en el portal DIAN → te llega un correo con un enlace.<br />
          2. Copia ese enlace y pégalo aquí. El sistema iniciará sesión y bajará los documentos.
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Enlace de la DIAN *</label>
          <textarea className="input font-mono text-xs" rows={3} value={link} onChange={e => setLink(e.target.value)}
            placeholder="https://catalogo-vpfe.dian.gov.co/User/AuthToken?pk=...&token=..." />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Tipo</label>
            <select className="input" value={dir} onChange={e => setDir(e.target.value as any)}>
              <option value="RECEIVED">Recibidos</option>
              <option value="SENT">Enviados</option>
            </select>
          </div>
          <div />
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Desde</label>
            <input type="date" className="input" value={dFrom} onChange={e => setDFrom(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Hasta</label>
            <input type="date" className="input" value={dTo} onChange={e => setDTo(e.target.value)} />
          </div>
        </div>
        <div className="flex justify-end gap-3 pt-2">
          <button onClick={onClose} className="btn-secondary">Cancelar</button>
          <button onClick={submit} disabled={busy} className="btn-primary disabled:opacity-50">{busy ? 'Descargando...' : 'Descargar'}</button>
        </div>
      </div>
    </Modal>
  );
}
