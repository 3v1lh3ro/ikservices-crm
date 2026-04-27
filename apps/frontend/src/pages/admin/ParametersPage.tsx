import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import {
  HiOutlinePlus,
  HiOutlinePencil,
  HiOutlineTrash,
  HiOutlineLockClosed,
  HiOutlineAdjustments,
} from 'react-icons/hi';
import Modal from '../../components/common/Modal';
import {
  parametersService,
  RoleParam,
  AreaParam,
} from '../../services/parameters.service';

type Tab = 'roles' | 'areas';

const TABS: { key: Tab; label: string }[] = [
  { key: 'roles', label: 'Roles' },
  { key: 'areas', label: 'Áreas' },
];

export default function ParametersPage() {
  const [activeTab, setActiveTab] = useState<Tab>('roles');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <HiOutlineAdjustments className="h-6 w-6 text-brand-500" />
          Parametrización
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Catálogos del sistema. Los registros marcados como <strong>Sistema</strong> no se pueden eliminar.
        </p>
      </div>

      <div className="card p-0 overflow-hidden">
        <div className="border-b border-gray-200 dark:border-dark-300">
          <div className="flex">
            {TABS.map((t) => (
              <button
                key={t.key}
                onClick={() => setActiveTab(t.key)}
                className={`px-5 py-3 text-sm font-medium transition-colors border-b-2 ${
                  activeTab === t.key
                    ? 'border-brand-500 text-brand-500'
                    : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="p-6">
          {activeTab === 'roles' && <RolesTab />}
          {activeTab === 'areas' && <AreasTab />}
        </div>
      </div>
    </div>
  );
}

// ============================================================
// ROLES
// ============================================================
function RolesTab() {
  const [roles, setRoles] = useState<RoleParam[]>([]);
  const [areas, setAreas] = useState<AreaParam[]>([]);
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<RoleParam | null>(null);
  const [form, setForm] = useState({ code: '', label: '', area: '', sortOrder: 100 });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    try {
      const [r, a] = await Promise.all([
        parametersService.listRoles(false),
        parametersService.listAreas(true),
      ]);
      setRoles(r);
      setAreas(a);
    } catch {
      toast.error('Error cargando roles');
    } finally {
      setLoading(false);
    }
  }

  function openCreate() {
    setEditing(null);
    setForm({ code: '', label: '', area: '', sortOrder: 100 });
    setShowModal(true);
  }

  function openEdit(r: RoleParam) {
    setEditing(r);
    setForm({
      code: r.code,
      label: r.label,
      area: r.area ?? '',
      sortOrder: r.sortOrder,
    });
    setShowModal(true);
  }

  async function handleSave() {
    if (!form.label.trim()) {
      toast.error('El nombre es obligatorio');
      return;
    }
    if (!editing) {
      if (!/^[A-Z][A-Z0-9_]*$/.test(form.code)) {
        toast.error('El código debe ser MAYÚSCULAS, números y guiones bajos');
        return;
      }
    }
    setSaving(true);
    try {
      if (editing) {
        const updated = await parametersService.updateRole(editing.id, {
          label: form.label,
          area: form.area || undefined,
          sortOrder: form.sortOrder,
        });
        setRoles((prev) => prev.map((x) => (x.id === updated.id ? updated : x)));
        toast.success('Rol actualizado');
      } else {
        const created = await parametersService.createRole({
          code: form.code.trim().toUpperCase(),
          label: form.label.trim(),
          area: form.area || undefined,
          sortOrder: form.sortOrder,
        });
        setRoles((prev) => [...prev, created].sort((a, b) => a.sortOrder - b.sortOrder));
        toast.success('Rol creado');
      }
      setShowModal(false);
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? 'Error guardando rol');
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleActive(r: RoleParam) {
    if (r.isSystem) {
      toast.error('Los roles del sistema no se pueden desactivar');
      return;
    }
    try {
      const updated = await parametersService.updateRole(r.id, { isActive: !r.isActive });
      setRoles((prev) => prev.map((x) => (x.id === updated.id ? updated : x)));
      toast.success(updated.isActive ? 'Rol activado' : 'Rol desactivado');
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? 'Error');
    }
  }

  async function handleDelete(r: RoleParam) {
    if (r.isSystem) {
      toast.error('Los roles del sistema no se pueden eliminar');
      return;
    }
    if (!confirm(`¿Eliminar el rol "${r.label}"? Esta acción no se puede deshacer.`)) return;
    try {
      await parametersService.removeRole(r.id);
      setRoles((prev) => prev.filter((x) => x.id !== r.id));
      toast.success('Rol eliminado');
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? 'Error eliminando');
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {roles.length} rol{roles.length === 1 ? '' : 'es'} configurados
        </p>
        <button className="btn-primary flex items-center gap-2" onClick={openCreate}>
          <HiOutlinePlus className="h-5 w-5" />
          Nuevo rol
        </button>
      </div>

      {loading ? (
        <div className="flex h-40 items-center justify-center text-gray-400">Cargando...</div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-dark-300">
          <table className="w-full text-sm">
            <thead className="border-b border-gray-200 dark:border-dark-300 bg-gray-50 dark:bg-dark-200">
              <tr>
                <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Código</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Nombre</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Área</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Orden</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Estado</th>
                <th className="px-4 py-3 text-right font-semibold text-gray-600 dark:text-gray-300">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-dark-300">
              {roles.map((r) => (
                <tr key={r.id} className="hover:bg-gray-50 dark:hover:bg-dark-200 transition-colors">
                  <td className="px-4 py-3 font-mono text-xs text-gray-700 dark:text-gray-200">
                    <div className="flex items-center gap-2">
                      {r.code}
                      {r.isSystem && (
                        <span title="Rol del sistema" className="text-amber-500">
                          <HiOutlineLockClosed className="h-3.5 w-3.5" />
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">{r.label}</td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-300">
                    {r.area ? (areas.find((a) => a.code === r.area)?.label ?? r.area) : '—'}
                  </td>
                  <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{r.sortOrder}</td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => handleToggleActive(r)}
                      disabled={r.isSystem}
                      className={`badge ${r.isActive ? 'badge-green' : 'badge-red'} ${
                        r.isSystem ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'
                      }`}
                    >
                      {r.isActive ? 'Activo' : 'Inactivo'}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => openEdit(r)}
                        className="rounded p-1.5 text-gray-500 hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-dark-300 dark:hover:text-white"
                        title="Editar"
                      >
                        <HiOutlinePencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(r)}
                        disabled={r.isSystem}
                        className={`rounded p-1.5 ${
                          r.isSystem
                            ? 'cursor-not-allowed text-gray-300 dark:text-dark-400'
                            : 'text-red-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20'
                        }`}
                        title={r.isSystem ? 'Rol del sistema' : 'Eliminar'}
                      >
                        <HiOutlineTrash className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {roles.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-gray-400">
                    Sin roles
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={showModal}
        onClose={() => setShowModal(false)}
        title={editing ? 'Editar rol' : 'Nuevo rol'}
        size="md"
      >
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Código *
            </label>
            <input
              className="input font-mono uppercase"
              placeholder="AUXILIAR_JURIDICO"
              value={form.code}
              disabled={!!editing}
              onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
            />
            <p className="mt-1 text-xs text-gray-400">
              MAYÚSCULAS, números y guiones bajos. No se puede cambiar después de crear.
            </p>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Nombre visible *
            </label>
            <input
              className="input"
              placeholder="Auxiliar Jurídico"
              value={form.label}
              onChange={(e) => setForm({ ...form, label: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Área
              </label>
              <select
                className="input"
                value={form.area}
                onChange={(e) => setForm({ ...form, area: e.target.value })}
              >
                <option value="">Sin área (transversal)</option>
                {areas.filter((a) => a.isActive).map((a) => (
                  <option key={a.code} value={a.code}>{a.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Orden
              </label>
              <input
                className="input"
                type="number"
                value={form.sortOrder}
                onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })}
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button className="btn-secondary" onClick={() => setShowModal(false)}>
              Cancelar
            </button>
            <button className="btn-primary" onClick={handleSave} disabled={saving}>
              {saving ? 'Guardando...' : editing ? 'Actualizar' : 'Crear'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

// ============================================================
// ÁREAS
// ============================================================
function AreasTab() {
  const [areas, setAreas] = useState<AreaParam[]>([]);
  const [loading, setLoading] = useState(true);

  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<AreaParam | null>(null);
  const [form, setForm] = useState({ code: '', label: '', sortOrder: 100 });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    load();
  }, []);

  async function load() {
    setLoading(true);
    try {
      setAreas(await parametersService.listAreas(false));
    } catch {
      toast.error('Error cargando áreas');
    } finally {
      setLoading(false);
    }
  }

  function openCreate() {
    setEditing(null);
    setForm({ code: '', label: '', sortOrder: 100 });
    setShowModal(true);
  }

  function openEdit(a: AreaParam) {
    setEditing(a);
    setForm({ code: a.code, label: a.label, sortOrder: a.sortOrder });
    setShowModal(true);
  }

  async function handleSave() {
    if (!form.label.trim()) {
      toast.error('El nombre es obligatorio');
      return;
    }
    if (!editing && !/^[A-Z][A-Z0-9_]*$/.test(form.code)) {
      toast.error('El código debe ser MAYÚSCULAS, números y guiones bajos');
      return;
    }
    setSaving(true);
    try {
      if (editing) {
        const updated = await parametersService.updateArea(editing.id, {
          label: form.label,
          sortOrder: form.sortOrder,
        });
        setAreas((prev) => prev.map((x) => (x.id === updated.id ? updated : x)));
        toast.success('Área actualizada');
      } else {
        const created = await parametersService.createArea({
          code: form.code.trim().toUpperCase(),
          label: form.label.trim(),
          sortOrder: form.sortOrder,
        });
        setAreas((prev) => [...prev, created].sort((a, b) => a.sortOrder - b.sortOrder));
        toast.success('Área creada');
      }
      setShowModal(false);
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? 'Error guardando');
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleActive(a: AreaParam) {
    if (a.isSystem) {
      toast.error('Las áreas del sistema no se pueden desactivar');
      return;
    }
    try {
      const updated = await parametersService.updateArea(a.id, { isActive: !a.isActive });
      setAreas((prev) => prev.map((x) => (x.id === updated.id ? updated : x)));
      toast.success(updated.isActive ? 'Área activada' : 'Área desactivada');
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? 'Error');
    }
  }

  async function handleDelete(a: AreaParam) {
    if (a.isSystem) {
      toast.error('Las áreas del sistema no se pueden eliminar');
      return;
    }
    if (!confirm(`¿Eliminar el área "${a.label}"?`)) return;
    try {
      await parametersService.removeArea(a.id);
      setAreas((prev) => prev.filter((x) => x.id !== a.id));
      toast.success('Área eliminada');
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? 'Error eliminando');
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-500 dark:text-gray-400">
          {areas.length} área{areas.length === 1 ? '' : 's'} configurada{areas.length === 1 ? '' : 's'}
        </p>
        <button className="btn-primary flex items-center gap-2" onClick={openCreate}>
          <HiOutlinePlus className="h-5 w-5" />
          Nueva área
        </button>
      </div>

      {loading ? (
        <div className="flex h-40 items-center justify-center text-gray-400">Cargando...</div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-dark-300">
          <table className="w-full text-sm">
            <thead className="border-b border-gray-200 dark:border-dark-300 bg-gray-50 dark:bg-dark-200">
              <tr>
                <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Código</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Nombre</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Orden</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">Estado</th>
                <th className="px-4 py-3 text-right font-semibold text-gray-600 dark:text-gray-300">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-dark-300">
              {areas.map((a) => (
                <tr key={a.id} className="hover:bg-gray-50 dark:hover:bg-dark-200 transition-colors">
                  <td className="px-4 py-3 font-mono text-xs text-gray-700 dark:text-gray-200">
                    <div className="flex items-center gap-2">
                      {a.code}
                      {a.isSystem && (
                        <span title="Área del sistema" className="text-amber-500">
                          <HiOutlineLockClosed className="h-3.5 w-3.5" />
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">{a.label}</td>
                  <td className="px-4 py-3 text-gray-500 dark:text-gray-400">{a.sortOrder}</td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => handleToggleActive(a)}
                      disabled={a.isSystem}
                      className={`badge ${a.isActive ? 'badge-green' : 'badge-red'} ${
                        a.isSystem ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'
                      }`}
                    >
                      {a.isActive ? 'Activa' : 'Inactiva'}
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => openEdit(a)}
                        className="rounded p-1.5 text-gray-500 hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-dark-300 dark:hover:text-white"
                        title="Editar"
                      >
                        <HiOutlinePencil className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(a)}
                        disabled={a.isSystem}
                        className={`rounded p-1.5 ${
                          a.isSystem
                            ? 'cursor-not-allowed text-gray-300 dark:text-dark-400'
                            : 'text-red-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20'
                        }`}
                        title={a.isSystem ? 'Área del sistema' : 'Eliminar'}
                      >
                        <HiOutlineTrash className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {areas.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-gray-400">
                    Sin áreas
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        open={showModal}
        onClose={() => setShowModal(false)}
        title={editing ? 'Editar área' : 'Nueva área'}
        size="md"
      >
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Código *
            </label>
            <input
              className="input font-mono uppercase"
              placeholder="LEGAL"
              value={form.code}
              disabled={!!editing}
              onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Nombre *
            </label>
            <input
              className="input"
              placeholder="Jurídico"
              value={form.label}
              onChange={(e) => setForm({ ...form, label: e.target.value })}
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Orden
            </label>
            <input
              className="input"
              type="number"
              value={form.sortOrder}
              onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })}
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button className="btn-secondary" onClick={() => setShowModal(false)}>
              Cancelar
            </button>
            <button className="btn-primary" onClick={handleSave} disabled={saving}>
              {saving ? 'Guardando...' : editing ? 'Actualizar' : 'Crear'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
