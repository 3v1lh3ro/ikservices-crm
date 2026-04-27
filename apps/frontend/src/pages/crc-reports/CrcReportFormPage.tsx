import { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { HiOutlinePlus, HiOutlineTrash, HiOutlineArrowLeft, HiOutlineDownload } from 'react-icons/hi';
import toast from 'react-hot-toast';
import {
  crcReportsService,
  type CreateCrcReportPayload,
  type CrcNodeInput,
  type CrcLinkInput,
} from '../../services/crc-reports.service';
import { clientsService } from '../../services/clients.service';

const TOPOLOGIAS = [
  { v: 1, label: 'Anillo' },
  { v: 2, label: 'Estrella' },
  { v: 3, label: 'Malla' },
  { v: 4, label: 'Bus' },
  { v: 5, label: 'Punto a punto' },
];
const TITULARES = [
  { v: 1, label: 'Propietario' },
  { v: 2, label: 'IRU (arrendado)' },
  { v: 3, label: 'Capacidad arrendada' },
  { v: 4, label: 'Fibra compartida' },
  { v: 5, label: 'Otro' },
];

type ClientOption = { id: string; companyName: string; fullName: string; nit: string };

function newNode(): CrcNodeInput {
  return {
    idNodo: '',
    nombre: '',
    municipio: '',
    capInsMb: null,
    capInsIx: null,
    capInsHi: null,
    lat: 0,
    lon: 0,
  };
}

function newLink(): CrcLinkInput {
  return {
    idEnlace: '',
    topologia: 5,
    idRedTop: '',
    titular: 1,
    capInsMb: null,
    capUtMb: null,
    capInsHi: null,
    capUPhi: null,
    capArrHi: null,
    hilosOff: null,
    municipio: '',
    coords: [],
  };
}

function coordsToText(coords: Array<[number, number]>): string {
  return coords.map(([lon, lat]) => `${lat},${lon}`).join('\n');
}

function textToCoords(text: string): Array<[number, number]> {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [lat, lon] = line.split(/[,;\s]+/).map(Number);
      return [lon, lat] as [number, number];
    })
    .filter(([lon, lat]) => !Number.isNaN(lon) && !Number.isNaN(lat));
}

export default function CrcReportFormPage() {
  const { id } = useParams<{ id: string }>();
  const isNew = !id || id === 'new';
  const navigate = useNavigate();

  const [clients, setClients] = useState<ClientOption[]>([]);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);

  const [clientId, setClientId] = useState('');
  const [year, setYear] = useState<number>(new Date().getFullYear());
  const [quarter, setQuarter] = useState<number>(
    Math.ceil((new Date().getMonth() + 1) / 3),
  );
  const [notes, setNotes] = useState('');

  const [nodes, setNodes] = useState<CrcNodeInput[]>([]);
  const [links, setLinks] = useState<CrcLinkInput[]>([]);
  const [coordsDraft, setCoordsDraft] = useState<Record<number, string>>({});

  const selectedClient = clients.find((c) => c.id === clientId);

  const loadClients = useCallback(async () => {
    try {
      const result = await clientsService.getAll(1, 200);
      setClients(result.data || []);
    } catch {
      toast.error('Error al cargar clientes');
    }
  }, []);

  const loadReport = useCallback(async () => {
    if (isNew) return;
    setLoading(true);
    try {
      const r = await crcReportsService.getById(id!);
      setClientId(r.clientId);
      setYear(r.year);
      setQuarter(r.quarter);
      setNotes(r.notes || '');
      setNodes(
        (r.nodes || []).map(({ id: _id, ...n }) => ({
          ...n,
          lat: Number(n.lat),
          lon: Number(n.lon),
        })),
      );
      const loadedLinks = (r.links || []).map(({ id: _id, ...l }) => ({
        ...l,
        coords: (l.coords || []).map(
          ([lon, lat]) => [Number(lon), Number(lat)] as [number, number],
        ),
      }));
      setLinks(loadedLinks);
      const draft: Record<number, string> = {};
      loadedLinks.forEach((l, i) => (draft[i] = coordsToText(l.coords)));
      setCoordsDraft(draft);
    } catch {
      toast.error('Error al cargar reporte');
      navigate('/crc-reports');
    } finally {
      setLoading(false);
    }
  }, [id, isNew, navigate]);

  useEffect(() => {
    loadClients();
    loadReport();
  }, [loadClients, loadReport]);

  const addNode = () => setNodes((s) => [...s, newNode()]);
  const updateNode = (i: number, patch: Partial<CrcNodeInput>) =>
    setNodes((s) => s.map((n, idx) => (idx === i ? { ...n, ...patch } : n)));
  const removeNode = (i: number) => setNodes((s) => s.filter((_, idx) => idx !== i));

  const addLink = () => {
    setLinks((s) => [...s, newLink()]);
    setCoordsDraft((s) => ({ ...s, [links.length]: '' }));
  };
  const updateLink = (i: number, patch: Partial<CrcLinkInput>) =>
    setLinks((s) => s.map((l, idx) => (idx === i ? { ...l, ...patch } : l)));
  const removeLink = (i: number) => {
    setLinks((s) => s.filter((_, idx) => idx !== i));
    setCoordsDraft((s) => {
      const next: Record<number, string> = {};
      Object.entries(s).forEach(([k, v]) => {
        const idx = Number(k);
        if (idx < i) next[idx] = v;
        else if (idx > i) next[idx - 1] = v;
      });
      return next;
    });
  };

  const commitCoords = (i: number) => {
    const text = coordsDraft[i] || '';
    updateLink(i, { coords: textToCoords(text) });
  };

  const validate = (): string | null => {
    if (!clientId) return 'Selecciona un cliente';
    if (!year || year < 2020) return 'Año inválido';
    if (!quarter || quarter < 1 || quarter > 4) return 'Trimestre inválido (1-4)';
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      if (!n.idNodo) return `Nodo #${i + 1}: ID_NODO requerido`;
      if (Number.isNaN(Number(n.lat)) || Number.isNaN(Number(n.lon)))
        return `Nodo #${i + 1}: latitud/longitud inválidas`;
    }
    for (let i = 0; i < links.length; i++) {
      const l = links[i];
      if (!l.idEnlace) return `Enlace #${i + 1}: ID_ENLACE requerido`;
      if ((l.coords || []).length < 2)
        return `Enlace #${i + 1}: debe tener al menos 2 puntos en la trayectoria`;
    }
    return null;
  };

  const buildPayload = (): CreateCrcReportPayload => ({
    clientId,
    year,
    quarter,
    notes: notes || null,
    nodes: nodes.map((n) => ({
      ...n,
      lat: Number(n.lat),
      lon: Number(n.lon),
      capInsMb: n.capInsMb != null ? Number(n.capInsMb) : null,
      capInsIx: n.capInsIx != null ? Number(n.capInsIx) : null,
      capInsHi: n.capInsHi != null ? Number(n.capInsHi) : null,
    })),
    links: links.map((l) => ({
      ...l,
      capInsMb: l.capInsMb != null ? Number(l.capInsMb) : null,
      capUtMb: l.capUtMb != null ? Number(l.capUtMb) : null,
      capInsHi: l.capInsHi != null ? Number(l.capInsHi) : null,
      capUPhi: l.capUPhi != null ? Number(l.capUPhi) : null,
      capArrHi: l.capArrHi != null ? Number(l.capArrHi) : null,
      hilosOff: l.hilosOff != null ? Number(l.hilosOff) : null,
    })),
  });

  const save = async () => {
    const err = validate();
    if (err) { toast.error(err); return; }
    setSaving(true);
    try {
      const payload = buildPayload();
      const result = isNew
        ? await crcReportsService.create(payload)
        : await crcReportsService.update(id!, payload);
      toast.success('Reporte guardado');
      if (isNew) navigate(`/crc-reports/${result.id}`);
    } catch (e: unknown) {
      const msg = (e as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(msg || 'Error al guardar');
    } finally {
      setSaving(false);
    }
  };

  const generate = async () => {
    await save();
    toast('Generador de .gpkg pendiente (paso siguiente del módulo)', { icon: '⏳' });
  };

  if (loading) {
    return <p className="py-8 text-center text-gray-500">Cargando...</p>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <button
          onClick={() => navigate('/crc-reports')}
          className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 dark:hover:text-gray-200"
        >
          <HiOutlineArrowLeft className="h-4 w-4" /> Volver
        </button>
      </div>

      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          {isNew ? 'Nuevo Reporte CRC' : 'Editar Reporte CRC'}
        </h1>
        <p className="text-gray-500 dark:text-gray-400">
          Mapa trimestral de red de fibra óptica (Circular 161 de 2025)
        </p>
      </div>

      {/* Cabecera */}
      <div className="card space-y-4">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Datos del reporte</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="label">Cliente (PRST) *</label>
            <select
              className="input"
              value={clientId}
              onChange={(e) => setClientId(e.target.value)}
              disabled={!isNew}
            >
              <option value="">Selecciona cliente...</option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.companyName || c.fullName} — NIT {c.nit}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Año *</label>
            <input
              type="number"
              className="input"
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              min={2020}
              max={2100}
            />
          </div>
          <div>
            <label className="label">Trimestre *</label>
            <select
              className="input"
              value={quarter}
              onChange={(e) => setQuarter(Number(e.target.value))}
            >
              <option value={1}>Q1 (Ene–Mar)</option>
              <option value={2}>Q2 (Abr–Jun)</option>
              <option value={3}>Q3 (Jul–Sep)</option>
              <option value={4}>Q4 (Oct–Dic)</option>
            </select>
          </div>
          <div>
            <label className="label">NIT heredado</label>
            <input
              type="text"
              className="input"
              value={(selectedClient?.nit || '').replace(/[^0-9]/g, '') || '—'}
              readOnly
            />
          </div>
        </div>
        <div>
          <label className="label">Notas (opcional)</label>
          <textarea
            className="input min-h-[60px]"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Contexto, observaciones..."
          />
        </div>
      </div>

      {/* NODOS */}
      <div className="card space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              NODOS ({nodes.length})
            </h2>
            <p className="text-xs text-gray-500">
              Puntos de red. Coordenadas en WGS84 (lat/lon decimal).
            </p>
          </div>
          <button onClick={addNode} className="btn-primary flex items-center gap-2 text-sm">
            <HiOutlinePlus className="h-4 w-4" /> Agregar nodo
          </button>
        </div>

        {nodes.length === 0 ? (
          <p className="py-6 text-center text-sm text-gray-500">
            Sin nodos. Agrega el primero con el botón de arriba.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 dark:border-dark-300 text-xs uppercase text-gray-500">
                  <th className="px-2 py-2 text-left">#</th>
                  <th className="px-2 py-2 text-left">ID_NODO *</th>
                  <th className="px-2 py-2 text-left">Nombre</th>
                  <th className="px-2 py-2 text-left">Municipio</th>
                  <th className="px-2 py-2 text-left">CAP_INS_MB</th>
                  <th className="px-2 py-2 text-left">CAP_INS_IX</th>
                  <th className="px-2 py-2 text-left">CAP_INS_HI</th>
                  <th className="px-2 py-2 text-left">Lat *</th>
                  <th className="px-2 py-2 text-left">Lon *</th>
                  <th className="px-2 py-2"></th>
                </tr>
              </thead>
              <tbody>
                {nodes.map((n, i) => (
                  <tr key={i} className="border-b border-gray-100 dark:border-dark-300">
                    <td className="px-2 py-2 text-xs text-gray-400">{i + 1}</td>
                    <td className="px-1 py-1">
                      <input
                        className="input py-1.5 text-sm"
                        value={n.idNodo}
                        onChange={(e) => updateNode(i, { idNodo: e.target.value })}
                      />
                    </td>
                    <td className="px-1 py-1">
                      <input
                        className="input py-1.5 text-sm"
                        value={n.nombre || ''}
                        onChange={(e) => updateNode(i, { nombre: e.target.value })}
                      />
                    </td>
                    <td className="px-1 py-1">
                      <input
                        className="input py-1.5 text-sm"
                        value={n.municipio || ''}
                        onChange={(e) => updateNode(i, { municipio: e.target.value })}
                      />
                    </td>
                    <td className="px-1 py-1">
                      <input
                        type="number"
                        className="input py-1.5 text-sm"
                        value={n.capInsMb ?? ''}
                        onChange={(e) =>
                          updateNode(i, {
                            capInsMb: e.target.value === '' ? null : Number(e.target.value),
                          })
                        }
                      />
                    </td>
                    <td className="px-1 py-1">
                      <input
                        type="number"
                        className="input py-1.5 text-sm"
                        value={n.capInsIx ?? ''}
                        onChange={(e) =>
                          updateNode(i, {
                            capInsIx: e.target.value === '' ? null : Number(e.target.value),
                          })
                        }
                      />
                    </td>
                    <td className="px-1 py-1">
                      <input
                        type="number"
                        className="input py-1.5 text-sm"
                        value={n.capInsHi ?? ''}
                        onChange={(e) =>
                          updateNode(i, {
                            capInsHi: e.target.value === '' ? null : Number(e.target.value),
                          })
                        }
                      />
                    </td>
                    <td className="px-1 py-1">
                      <input
                        type="number"
                        step="0.0000001"
                        className="input py-1.5 text-sm"
                        value={n.lat}
                        onChange={(e) => updateNode(i, { lat: Number(e.target.value) })}
                      />
                    </td>
                    <td className="px-1 py-1">
                      <input
                        type="number"
                        step="0.0000001"
                        className="input py-1.5 text-sm"
                        value={n.lon}
                        onChange={(e) => updateNode(i, { lon: Number(e.target.value) })}
                      />
                    </td>
                    <td className="px-1 py-1">
                      <button
                        onClick={() => removeNode(i)}
                        className="text-red-500 hover:text-red-700"
                        title="Eliminar"
                      >
                        <HiOutlineTrash className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ENLACES */}
      <div className="card space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              ENLACES ({links.length})
            </h2>
            <p className="text-xs text-gray-500">
              Tramos de fibra. La trayectoria se ingresa como lista de puntos "lat,lon" (uno por línea).
            </p>
          </div>
          <button onClick={addLink} className="btn-primary flex items-center gap-2 text-sm">
            <HiOutlinePlus className="h-4 w-4" /> Agregar enlace
          </button>
        </div>

        {links.length === 0 ? (
          <p className="py-6 text-center text-sm text-gray-500">
            Sin enlaces. Agrega el primero con el botón de arriba.
          </p>
        ) : (
          <div className="space-y-4">
            {links.map((l, i) => (
              <div
                key={i}
                className="rounded-lg border border-gray-200 p-3 dark:border-dark-300"
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-sm font-semibold text-gray-700 dark:text-gray-200">
                    Enlace #{i + 1}
                  </span>
                  <button
                    onClick={() => removeLink(i)}
                    className="text-red-500 hover:text-red-700"
                    title="Eliminar"
                  >
                    <HiOutlineTrash className="h-4 w-4" />
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                  <div>
                    <label className="label text-xs">ID_ENLACE *</label>
                    <input
                      className="input py-1.5 text-sm"
                      value={l.idEnlace}
                      onChange={(e) => updateLink(i, { idEnlace: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="label text-xs">TOPOLOGIA *</label>
                    <select
                      className="input py-1.5 text-sm"
                      value={l.topologia}
                      onChange={(e) => updateLink(i, { topologia: Number(e.target.value) })}
                    >
                      {TOPOLOGIAS.map((t) => (
                        <option key={t.v} value={t.v}>{t.v} — {t.label}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="label text-xs">ID_RED_TOP</label>
                    <input
                      className="input py-1.5 text-sm"
                      value={l.idRedTop || ''}
                      onChange={(e) => updateLink(i, { idRedTop: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="label text-xs">TITULAR *</label>
                    <select
                      className="input py-1.5 text-sm"
                      value={l.titular}
                      onChange={(e) => updateLink(i, { titular: Number(e.target.value) })}
                    >
                      {TITULARES.map((t) => (
                        <option key={t.v} value={t.v}>{t.v} — {t.label}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="label text-xs">CAP_INS_MB</label>
                    <input
                      type="number"
                      className="input py-1.5 text-sm"
                      value={l.capInsMb ?? ''}
                      onChange={(e) =>
                        updateLink(i, {
                          capInsMb: e.target.value === '' ? null : Number(e.target.value),
                        })
                      }
                    />
                  </div>
                  <div>
                    <label className="label text-xs">CAP_UT_MB</label>
                    <input
                      type="number"
                      className="input py-1.5 text-sm"
                      value={l.capUtMb ?? ''}
                      onChange={(e) =>
                        updateLink(i, {
                          capUtMb: e.target.value === '' ? null : Number(e.target.value),
                        })
                      }
                    />
                  </div>
                  <div>
                    <label className="label text-xs">CAP_INS_HI</label>
                    <input
                      type="number"
                      className="input py-1.5 text-sm"
                      value={l.capInsHi ?? ''}
                      onChange={(e) =>
                        updateLink(i, {
                          capInsHi: e.target.value === '' ? null : Number(e.target.value),
                        })
                      }
                    />
                  </div>
                  <div>
                    <label className="label text-xs">CAP_U_P_HI</label>
                    <input
                      type="number"
                      className="input py-1.5 text-sm"
                      value={l.capUPhi ?? ''}
                      onChange={(e) =>
                        updateLink(i, {
                          capUPhi: e.target.value === '' ? null : Number(e.target.value),
                        })
                      }
                    />
                  </div>
                  <div>
                    <label className="label text-xs">CAP_ARR_HI</label>
                    <input
                      type="number"
                      className="input py-1.5 text-sm"
                      value={l.capArrHi ?? ''}
                      onChange={(e) =>
                        updateLink(i, {
                          capArrHi: e.target.value === '' ? null : Number(e.target.value),
                        })
                      }
                    />
                  </div>
                  <div>
                    <label className="label text-xs">HILOS_OFF</label>
                    <input
                      type="number"
                      className="input py-1.5 text-sm"
                      value={l.hilosOff ?? ''}
                      onChange={(e) =>
                        updateLink(i, {
                          hilosOff: e.target.value === '' ? null : Number(e.target.value),
                        })
                      }
                    />
                  </div>
                  <div>
                    <label className="label text-xs">Municipio</label>
                    <input
                      className="input py-1.5 text-sm"
                      value={l.municipio || ''}
                      onChange={(e) => updateLink(i, { municipio: e.target.value })}
                    />
                  </div>
                </div>
                <div className="mt-3">
                  <label className="label text-xs">
                    Trayectoria — una pareja <code>lat,lon</code> por línea (mínimo 2 puntos) *
                  </label>
                  <textarea
                    className="input min-h-[90px] font-mono text-xs"
                    value={coordsDraft[i] ?? coordsToText(l.coords)}
                    onChange={(e) =>
                      setCoordsDraft((s) => ({ ...s, [i]: e.target.value }))
                    }
                    onBlur={() => commitCoords(i)}
                    placeholder={'1.2083,-77.2811\n1.2240,-77.2833'}
                  />
                  <p className="mt-1 text-xs text-gray-400">
                    {l.coords.length} punto{l.coords.length !== 1 ? 's' : ''} válido{l.coords.length !== 1 ? 's' : ''}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Acciones */}
      <div className="flex flex-wrap items-center justify-end gap-3">
        <button
          onClick={() => navigate('/crc-reports')}
          className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 dark:border-dark-300 dark:text-gray-300 dark:hover:bg-dark-300"
        >
          Cancelar
        </button>
        <button onClick={save} disabled={saving} className="btn-primary">
          {saving ? 'Guardando...' : 'Guardar'}
        </button>
        <button
          onClick={generate}
          disabled={saving}
          className="flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50"
          title="Genera los 2 .gpkg (NODOS y ENLACES) con nomenclatura CRC"
        >
          <HiOutlineDownload className="h-4 w-4" />
          Guardar y generar .gpkg
        </button>
      </div>
    </div>
  );
}
