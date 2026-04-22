import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import {
  HiOutlinePlus,
  HiOutlinePencil,
  HiOutlineTrash,
  HiOutlineLockClosed,
  HiOutlineSearch,
} from 'react-icons/hi';
import Modal from '../../components/common/Modal';
import { usersService, UserDto, CreateUserPayload, UpdateUserPayload } from '../../services/users.service';
import { useAuth } from '../../context/AuthContext';
import { useMasterPassword } from '../../context/MasterPasswordContext';
import { usePermissions } from '../../context/PermissionsContext';

const ROLES = [
  'SUPER_ADMIN', 'GERENTE', 'SUBGERENTE',
  'COORDINADORA_MINTIC', 'AUXILIAR_MINTIC',
  'AUXILIAR_CONTABLE', 'CONTADORA_JUNIOR', 'CONTADORA_SENIOR',
  'EJECUTIVO_SENIOR', 'EJECUTIVO_JUNIOR',
  'CLIENT',
];
const AREAS = ['MINTIC', 'ACCOUNTING', 'LEGAL', 'COMMERCIAL', 'TECHNICAL', 'MARKETING', 'OPERATIONS'];

const ROLE_LABELS: Record<string, string> = {
  SUPER_ADMIN: 'Superusuario',
  GERENTE: 'Gerente',
  SUBGERENTE: 'Subgerente',
  COORDINADORA_MINTIC: 'Coordinadora MinTIC',
  AUXILIAR_MINTIC: 'Auxiliar MinTIC',
  AUXILIAR_CONTABLE: 'Auxiliar Contable',
  CONTADORA_JUNIOR: 'Contadora Junior',
  CONTADORA_SENIOR: 'Contadora Senior',
  EJECUTIVO_SENIOR: 'Ejecutivo Senior',
  EJECUTIVO_JUNIOR: 'Ejecutivo Junior',
  CLIENT: 'Cliente (Portal)',
};

const AREA_LABELS: Record<string, string> = {
  MINTIC: 'MinTIC',
  ACCOUNTING: 'Contable',
  LEGAL: 'Jurídico',
  COMMERCIAL: 'Comercial',
  TECHNICAL: 'Técnico',
  MARKETING: 'Marketing',
  OPERATIONS: 'Operaciones',
};

/** Gerente y Subgerente no tienen área específica — tienen acceso transversal */
function getDisplayArea(role: string, area?: string | null): string {
  if (role === 'SUPER_ADMIN') return 'Todas las áreas';
  if (role === 'GERENTE') return 'Alta Dirección';
  if (role === 'SUBGERENTE') return 'Dirección General';
  return area ? (AREA_LABELS[area] ?? area) : '—';
}

const roleBadge: Record<string, string> = {
  SUPER_ADMIN: 'badge-red',
  GERENTE: 'badge-blue',
  SUBGERENTE: 'badge-blue',
  COORDINADORA_MINTIC: 'badge-green',
  AUXILIAR_MINTIC: 'badge-green',
  AUXILIAR_CONTABLE: 'badge-green',
  CONTADORA_JUNIOR: 'badge-green',
  CONTADORA_SENIOR: 'badge-green',
  EJECUTIVO_SENIOR: 'badge-green',
  EJECUTIVO_JUNIOR: 'badge-green',
  CLIENT: 'badge-yellow',
};

interface UserFormData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
  role: string;
  area: string;
}

const EMPTY_FORM: UserFormData = {
  firstName: '',
  lastName: '',
  email: '',
  password: '',
  confirmPassword: '',
  role: 'EJECUTIVO_JUNIOR',
  area: '',
};

export default function UsersPage() {
  const { user: currentUser } = useAuth();
  const { requireMaster } = useMasterPassword();
  const { can } = usePermissions();
  const [users, setUsers] = useState<UserDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  // Create / Edit modal
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState<UserDto | null>(null);
  const [form, setForm] = useState<UserFormData>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  // Password modal
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordTarget, setPasswordTarget] = useState<UserDto | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [savingPwd, setSavingPwd] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  async function fetchUsers() {
    setLoading(true);
    try {
      const data = await usersService.getAll();
      setUsers(data);
    } catch {
      toast.error('Error cargando usuarios');
    } finally {
      setLoading(false);
    }
  }

  function openCreate() {
    setEditingUser(null);
    setForm(EMPTY_FORM);
    setShowModal(true);
  }

  function openEdit(u: UserDto) {
    setEditingUser(u);
    setForm({
      firstName: u.firstName,
      lastName: u.lastName,
      email: u.email,
      password: '',
      confirmPassword: '',
      role: u.role,
      area: u.area ?? '',
    });
    setShowModal(true);
  }

  async function handleSave() {
    if (!form.firstName || !form.lastName || !form.email || !form.role) {
      toast.error('Completa los campos obligatorios');
      return;
    }
    if (!editingUser) {
      if (form.password.length < 6) {
        toast.error('La contraseña debe tener al menos 6 caracteres');
        return;
      }
      if (form.password !== form.confirmPassword) {
        toast.error('Las contraseñas no coinciden');
        return;
      }
    }
    // Si se está editando y cambia el rol, pedir contraseña maestra
    let masterToken: string | undefined;
    if (editingUser && editingUser.role !== form.role) {
      const token = await requireMaster(
        'update_user_role',
        `Cambiar rol de ${editingUser.firstName} ${editingUser.lastName}`,
      );
      if (!token) return;
      masterToken = token;
    }
    setSaving(true);
    try {
      if (editingUser) {
        const payload: UpdateUserPayload = {
          firstName: form.firstName,
          lastName: form.lastName,
          email: form.email,
          role: form.role,
          area: ['SUPER_ADMIN', 'GERENTE', 'SUBGERENTE'].includes(form.role)
            ? undefined
            : (form.area || undefined),
        };
        const updated = await usersService.update(editingUser.id, payload, masterToken);
        setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
        toast.success('Usuario actualizado');
      } else {
        const payload: CreateUserPayload = {
          firstName: form.firstName,
          lastName: form.lastName,
          email: form.email,
          password: form.password,
          role: form.role,
          area: ['SUPER_ADMIN', 'GERENTE', 'SUBGERENTE'].includes(form.role)
            ? undefined
            : (form.area || undefined),
        };
        const created = await usersService.create(payload);
        setUsers((prev) => [created, ...prev]);
        toast.success('Usuario creado');
      }
      setShowModal(false);
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? 'Error guardando usuario');
    } finally {
      setSaving(false);
    }
  }

  async function handleToggleActive(u: UserDto) {
    if (u.id === currentUser?.id) {
      toast.error('No puedes desactivarte a ti mismo');
      return;
    }
    try {
      const updated = await usersService.toggleActive(u.id);
      setUsers((prev) => prev.map((x) => (x.id === updated.id ? updated : x)));
      toast.success(updated.isActive ? 'Usuario activado' : 'Usuario desactivado');
    } catch {
      toast.error('Error cambiando estado');
    }
  }

  async function handleDelete(u: UserDto) {
    if (u.id === currentUser?.id) {
      toast.error('No puedes eliminarte a ti mismo');
      return;
    }
    if (!confirm(`¿Eliminar a ${u.firstName} ${u.lastName}?`)) return;
    const token = await requireMaster('delete_user', `Eliminar usuario ${u.firstName} ${u.lastName}`);
    if (!token) return;
    try {
      await usersService.remove(u.id, token);
      setUsers((prev) => prev.filter((x) => x.id !== u.id));
      toast.success('Usuario eliminado');
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? 'Error eliminando usuario');
    }
  }

  function openPasswordModal(u: UserDto) {
    setPasswordTarget(u);
    setNewPassword('');
    setShowPasswordModal(true);
  }

  async function handleChangePassword() {
    if (newPassword.length < 6) {
      toast.error('La contraseña debe tener al menos 6 caracteres');
      return;
    }
    setSavingPwd(true);
    try {
      await usersService.changePassword(passwordTarget!.id, newPassword);
      toast.success('Contraseña actualizada');
      setShowPasswordModal(false);
    } catch {
      toast.error('Error actualizando contraseña');
    } finally {
      setSavingPwd(false);
    }
  }

  const filtered = users.filter((u) => {
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      u.firstName.toLowerCase().includes(q) ||
      u.lastName.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q);
    const matchRole = !roleFilter || u.role === roleFilter;
    return matchSearch && matchRole;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Usuarios</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Administración de usuarios y roles
          </p>
        </div>
        {can('usuarios', 'crear') && (
          <button className="btn-primary flex items-center gap-2" onClick={openCreate}>
            <HiOutlinePlus className="h-5 w-5" />
            Nuevo Usuario
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="card flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <HiOutlineSearch className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            className="input pl-9"
            placeholder="Buscar por nombre o email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="input sm:w-44"
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
        >
          <option value="">Todos los roles</option>
          {ROLES.map((r) => (
            <option key={r} value={r}>{ROLE_LABELS[r]}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="card overflow-x-auto p-0">
        {loading ? (
          <div className="flex h-40 items-center justify-center text-gray-400">Cargando...</div>
        ) : filtered.length === 0 ? (
          <div className="flex h-40 items-center justify-center text-gray-400">
            No hay usuarios
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="border-b border-gray-200 dark:border-dark-300 bg-gray-50 dark:bg-dark-200">
              <tr>
                <th className="px-6 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">
                  Nombre
                </th>
                <th className="px-6 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">
                  Email
                </th>
                <th className="px-6 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">
                  Rol
                </th>
                <th className="px-6 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">
                  Área
                </th>
                <th className="px-6 py-3 text-left font-semibold text-gray-600 dark:text-gray-300">
                  Estado
                </th>
                <th className="px-6 py-3 text-right font-semibold text-gray-600 dark:text-gray-300">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-dark-300">
              {filtered.map((u) => (
                <tr key={u.id} className="hover:bg-gray-50 dark:hover:bg-dark-200 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-500 text-xs font-bold text-white">
                        {u.firstName[0]}{u.lastName[0]}
                      </div>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {u.firstName} {u.lastName}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-600 dark:text-gray-300">{u.email}</td>
                  <td className="px-6 py-4">
                    <span className={`badge ${roleBadge[u.role] ?? 'badge-yellow'}`}>
                      {ROLE_LABELS[u.role] ?? u.role}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-600 dark:text-gray-300">
                    {getDisplayArea(u.role, u.area)}
                  </td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => handleToggleActive(u)}
                      className={`badge cursor-pointer ${u.isActive ? 'badge-green' : 'badge-red'}`}
                      title={u.isActive ? 'Click para desactivar' : 'Click para activar'}
                    >
                      {u.isActive ? 'Activo' : 'Inactivo'}
                    </button>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      {can('usuarios', 'editar') && (
                        <button
                          onClick={() => openEdit(u)}
                          className="rounded p-1.5 text-gray-500 hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-dark-300 dark:hover:text-white"
                          title="Editar"
                        >
                          <HiOutlinePencil className="h-4 w-4" />
                        </button>
                      )}
                      {can('usuarios', 'editar') && (
                        <button
                          onClick={() => openPasswordModal(u)}
                          className="rounded p-1.5 text-gray-500 hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-dark-300 dark:hover:text-white"
                          title="Cambiar contraseña"
                        >
                          <HiOutlineLockClosed className="h-4 w-4" />
                        </button>
                      )}
                      {can('usuarios', 'eliminar') && u.id !== currentUser?.id && (
                        <button
                          onClick={() => handleDelete(u)}
                          className="rounded p-1.5 text-red-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20"
                          title="Eliminar"
                        >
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

      {/* Create / Edit Modal */}
      <Modal
        open={showModal}
        onClose={() => setShowModal(false)}
        title={editingUser ? 'Editar Usuario' : 'Nuevo Usuario'}
        size="md"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Nombre *
              </label>
              <input
                className="input"
                value={form.firstName}
                onChange={(e) => setForm({ ...form, firstName: e.target.value })}
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Apellido *
              </label>
              <input
                className="input"
                value={form.lastName}
                onChange={(e) => setForm({ ...form, lastName: e.target.value })}
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Email *
            </label>
            <input
              className="input"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          {!editingUser && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Contraseña *
                </label>
                <input
                  className="input"
                  type="password"
                  placeholder="Mínimo 6 caracteres"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Repetir contraseña *
                </label>
                <input
                  className={`input ${
                    form.confirmPassword && form.confirmPassword !== form.password
                      ? 'border-red-400 focus:ring-red-400'
                      : ''
                  }`}
                  type="password"
                  placeholder="Repite la contraseña"
                  value={form.confirmPassword}
                  onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                />
                {form.confirmPassword && form.confirmPassword !== form.password && (
                  <p className="mt-1 text-xs text-red-500">Las contraseñas no coinciden</p>
                )}
              </div>
            </div>
          )}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Rol *
              </label>
              <select
                className="input"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
              >
                {ROLES.map((r) => (
                  <option key={r} value={r}>{ROLE_LABELS[r]}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Área
              </label>
              {['SUPER_ADMIN', 'GERENTE', 'SUBGERENTE'].includes(form.role) ? (
                <div className="input flex items-center bg-gray-50 dark:bg-dark-200 text-gray-600 dark:text-gray-300">
                  {getDisplayArea(form.role, null)} · acceso transversal
                </div>
              ) : (
                <select
                  className="input"
                  value={form.area}
                  onChange={(e) => setForm({ ...form, area: e.target.value })}
                >
                  <option value="">Sin área</option>
                  {AREAS.map((a) => (
                    <option key={a} value={a}>{AREA_LABELS[a]}</option>
                  ))}
                </select>
              )}
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button className="btn-secondary" onClick={() => setShowModal(false)}>
              Cancelar
            </button>
            <button className="btn-primary" onClick={handleSave} disabled={saving}>
              {saving ? 'Guardando...' : editingUser ? 'Actualizar' : 'Crear'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Password Modal */}
      <Modal
        open={showPasswordModal}
        onClose={() => setShowPasswordModal(false)}
        title={`Contraseña: ${passwordTarget?.firstName} ${passwordTarget?.lastName}`}
        size="sm"
      >
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Nueva contraseña
            </label>
            <input
              className="input"
              type="password"
              placeholder="Mínimo 6 caracteres"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-3">
            <button className="btn-secondary" onClick={() => setShowPasswordModal(false)}>
              Cancelar
            </button>
            <button className="btn-primary" onClick={handleChangePassword} disabled={savingPwd}>
              {savingPwd ? 'Guardando...' : 'Cambiar'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
