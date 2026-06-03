import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { HiOutlineShieldCheck, HiOutlineLockClosed, HiOutlineRefresh } from 'react-icons/hi';
import { permissionsService } from '../../services/permissions.service';
import { parametersService } from '../../services/parameters.service';

const MODULES = [
  { key: 'dashboard', label: 'Dashboard', actions: ['ver'] },
  { key: 'clientes', label: 'Clientes', actions: ['ver', 'crear', 'editar', 'eliminar'] },
  { key: 'procesos', label: 'Procesos', actions: ['ver', 'crear', 'editar', 'eliminar'] },
  { key: 'actividades', label: 'Actividades', actions: ['ver', 'crear', 'editar', 'eliminar'] },
  { key: 'documentos', label: 'Documentos', actions: ['ver', 'crear', 'editar', 'eliminar'] },
  { key: 'finanzas', label: 'Finanzas', actions: ['ver', 'crear', 'editar', 'eliminar'] },
  { key: 'reportes_crc', label: 'Reportes CRC', actions: ['ver', 'crear', 'editar', 'eliminar'] },
  { key: 'usuarios', label: 'Usuarios', actions: ['ver', 'crear', 'editar', 'eliminar'] },
  { key: 'auditoria', label: 'Auditoría', actions: ['ver'] },
  { key: 'permisos', label: 'Permisos', actions: ['ver', 'editar'] },
  // Área Jurídica
  { key: 'contratos', label: 'Contratos', actions: ['ver', 'crear', 'editar', 'eliminar'] },
  { key: 'candidatos', label: 'Hojas de vida', actions: ['ver', 'crear', 'editar', 'eliminar'] },
  { key: 'terceros', label: 'Terceros', actions: ['ver', 'crear', 'editar', 'eliminar'] },
  { key: 'asesorias', label: 'Asesorías', actions: ['ver', 'crear', 'editar', 'eliminar'] },
  { key: 'acompanamientos', label: 'Acompañamientos', actions: ['ver', 'crear', 'editar', 'eliminar'] },
];

const ACTION_LABELS: Record<string, string> = {
  ver: 'Ver', crear: 'Crear', editar: 'Editar', eliminar: 'Eliminar',
};

type PermMap = Record<string, Record<string, boolean>>;

function Toggle({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none ${
        checked ? 'bg-brand-500' : 'bg-gray-200 dark:bg-dark-400'
      }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition duration-200 ${
          checked ? 'translate-x-4' : 'translate-x-0'
        }`}
      />
    </button>
  );
}

type RoleTab = { code: string; label: string };

export default function RolePermissionsPage() {
  const [roles, setRoles] = useState<RoleTab[]>([]);
  const [activeRole, setActiveRole] = useState('');
  const [allPerms, setAllPerms] = useState<Record<string, PermMap>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    loadAll();
  }, []);

  function labelFor(role: string): string {
    return roles.find(r => r.code === role)?.label ?? role;
  }

  async function loadAll() {
    setLoading(true);
    try {
      const [list, roleParams] = await Promise.all([
        permissionsService.getAll(),
        parametersService.listRoles(),
      ]);
      const map: Record<string, PermMap> = {};
      for (const rp of list) map[rp.role] = rp.permissions;
      setAllPerms(map);

      // Pestañas dinámicas: todos los roles del catálogo excepto SUPER_ADMIN
      // (que bypasea permisos) y roles inactivos.
      const tabs = roleParams
        .filter(r => r.code !== 'SUPER_ADMIN' && r.isActive)
        .map(r => ({ code: r.code, label: r.label }));
      setRoles(tabs);
      setActiveRole(prev => (prev && tabs.some(t => t.code === prev) ? prev : tabs[0]?.code ?? ''));
    } catch {
      toast.error('Error cargando permisos');
    } finally {
      setLoading(false);
    }
  }

  function getPerms(role: string): PermMap {
    return allPerms[role] ?? {};
  }

  function toggle(role: string, mod: string, action: string, value: boolean) {
    setAllPerms(prev => ({
      ...prev,
      [role]: {
        ...(prev[role] ?? {}),
        [mod]: {
          ...(prev[role]?.[mod] ?? {}),
          [action]: value,
        },
      },
    }));
    setDirty(true);
  }

  async function handleSave() {
    setSaving(true);
    try {
      await permissionsService.updateRole(activeRole, getPerms(activeRole));
      toast.success(`Permisos de ${labelFor(activeRole)} guardados`);
      setDirty(false);
    } catch {
      toast.error('Error guardando permisos');
    } finally {
      setSaving(false);
    }
  }

  async function handleReset() {
    if (!confirm(`¿Restaurar los permisos de ${labelFor(activeRole)} a los valores predeterminados?`)) return;
    setSaving(true);
    try {
      const updated = await permissionsService.resetToDefaults(activeRole);
      setAllPerms(prev => ({ ...prev, [activeRole]: updated.permissions }));
      setDirty(false);
      toast.success(`Permisos de ${labelFor(activeRole)} restaurados`);
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? 'Error restaurando permisos');
    } finally {
      setSaving(false);
    }
  }

  function handleTabChange(role: string) {
    if (dirty) {
      if (!confirm('Tienes cambios sin guardar. ¿Continuar sin guardar?')) return;
    }
    setActiveRole(role);
    setDirty(false);
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Permisos por Rol</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Configura qué puede hacer cada rol en cada módulo
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            className="btn-secondary flex items-center gap-2"
            onClick={handleReset}
            disabled={saving}
            title="Restaurar valores predeterminados"
          >
            <HiOutlineRefresh className="h-4 w-4" />
            Restaurar defaults
          </button>
          {dirty && (
            <button
              className="btn-primary"
              onClick={handleSave}
              disabled={saving}
            >
              {saving ? 'Guardando...' : 'Guardar cambios'}
            </button>
          )}
        </div>
      </div>

      {/* SUPER_ADMIN banner */}
      <div className="card flex items-center gap-3 border-brand-500/30 bg-brand-500/5 dark:bg-brand-500/10">
        <HiOutlineShieldCheck className="h-6 w-6 shrink-0 text-brand-500" />
        <div>
          <p className="font-semibold text-gray-900 dark:text-white">Superusuario</p>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            El rol <strong>Superusuario</strong> tiene acceso total a todos los módulos y bypasea cualquier restricción de permisos.
          </p>
        </div>
        <span className="ml-auto shrink-0 rounded-full bg-brand-500 px-3 py-1 text-xs font-semibold text-white">
          Acceso total
        </span>
      </div>

      {loading ? (
        <div className="flex h-48 items-center justify-center text-gray-400">Cargando...</div>
      ) : (
        <div className="card p-0 overflow-hidden">
          {/* Role tabs */}
          <div className="overflow-x-auto border-b border-gray-200 dark:border-dark-300">
            <div className="flex min-w-max">
              {roles.map(({ code, label }) => (
                <button
                  key={code}
                  onClick={() => handleTabChange(code)}
                  className={`whitespace-nowrap px-5 py-3 text-sm font-medium transition-colors border-b-2 ${
                    activeRole === code
                      ? 'border-brand-500 text-brand-500'
                      : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Permissions matrix */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 dark:bg-dark-200">
                <tr>
                  <th className="px-6 py-3 text-left font-semibold text-gray-600 dark:text-gray-300 w-48">
                    Módulo
                  </th>
                  {(['ver', 'crear', 'editar', 'eliminar'] as const).map(action => (
                    <th key={action} className="px-6 py-3 text-center font-semibold text-gray-600 dark:text-gray-300">
                      {ACTION_LABELS[action]}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-dark-300">
                {MODULES.map(({ key: mod, label, actions }) => {
                  const perms = getPerms(activeRole);
                  return (
                    <tr key={mod} className="hover:bg-gray-50 dark:hover:bg-dark-200 transition-colors">
                      <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">
                        {label}
                      </td>
                      {(['ver', 'crear', 'editar', 'eliminar'] as const).map(action => (
                        <td key={action} className="px-6 py-4 text-center">
                          {actions.includes(action) ? (
                            <div className="flex justify-center">
                              <Toggle
                                checked={perms[mod]?.[action] === true}
                                onChange={(v) => toggle(activeRole, mod, action, v)}
                              />
                            </div>
                          ) : (
                            <span className="text-gray-200 dark:text-dark-400">
                              <HiOutlineLockClosed className="mx-auto h-4 w-4" />
                            </span>
                          )}
                        </td>
                      ))}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Save footer */}
          <div className="border-t border-gray-200 dark:border-dark-300 px-6 py-4 flex justify-between items-center">
            <p className="text-xs text-gray-400 dark:text-gray-500">
              Los usuarios afectados deben cerrar sesión e iniciar de nuevo para ver los cambios
            </p>
            <button
              className="btn-primary disabled:opacity-50"
              onClick={handleSave}
              disabled={saving || !dirty}
            >
              {saving ? 'Guardando...' : 'Guardar cambios'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
