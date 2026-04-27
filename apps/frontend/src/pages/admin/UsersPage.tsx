import { useState, useEffect, useRef } from 'react';
import toast from 'react-hot-toast';
import {
  HiOutlinePlus,
  HiOutlinePencil,
  HiOutlineTrash,
  HiOutlineLockClosed,
  HiOutlineSearch,
  HiOutlineCamera,
  HiOutlineX,
} from 'react-icons/hi';
import Modal from '../../components/common/Modal';
import { usersService, UserDto, CreateUserPayload, UpdateUserPayload } from '../../services/users.service';
import { parametersService, RoleParam, AreaParam } from '../../services/parameters.service';
import { useAuth } from '../../context/AuthContext';
import { useMasterPassword } from '../../context/MasterPasswordContext';
import { usePermissions } from '../../context/PermissionsContext';

const TRANSVERSAL_ROLES = ['SUPER_ADMIN', 'GERENTE', 'SUBGERENTE'];

function getRoleBadge(code: string): string {
  if (code === 'SUPER_ADMIN') return 'badge-red';
  if (code === 'GERENTE' || code === 'SUBGERENTE') return 'badge-blue';
  if (code === 'CLIENT') return 'badge-yellow';
  return 'badge-green';
}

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
  const [roles, setRoles] = useState<RoleParam[]>([]);
  const [areas, setAreas] = useState<AreaParam[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');

  // Create / Edit modal
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState<UserDto | null>(null);
  const [form, setForm] = useState<UserFormData>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Password modal
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [passwordTarget, setPasswordTarget] = useState<UserDto | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [savingPwd, setSavingPwd] = useState(false);

  const roleLabel = (code: string) =>
    roles.find((r) => r.code === code)?.label ?? code;
  const areaLabel = (code: string | null | undefined) =>
    code ? (areas.find((a) => a.code === code)?.label ?? code) : '';

  function getDisplayArea(role: string, area?: string | null): string {
    if (role === 'SUPER_ADMIN') return 'Todas las áreas';
    if (role === 'GERENTE') return 'Alta Dirección';
    if (role === 'SUBGERENTE') return 'Dirección General';
    return area ? areaLabel(area) : '—';
  }

  useEffect(() => {
    fetchAll();
  }, []);

  async function fetchAll() {
    setLoading(true);
    try {
      const [u, r, a] = await Promise.all([
        usersService.getAll(),
        parametersService.listRoles(true),
        parametersService.listAreas(true),
      ]);
      setUsers(u);
      setRoles(r);
      setAreas(a);
      const defaultRole = r.find((x) => x.code === 'EJECUTIVO_JUNIOR') ?? r[0];
      if (defaultRole) {
        setForm((prev) => ({ ...prev, role: prev.role || defaultRole.code }));
      }
    } catch {
      toast.error('Error cargando datos');
    } finally {
      setLoading(false);
    }
  }

  function resetAvatarState() {
    setAvatarFile(null);
    setAvatarPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  function openCreate() {
    setEditingUser(null);
    setForm(EMPTY_FORM);
    resetAvatarState();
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
    resetAvatarState();
    setAvatarPreview(u.avatar ?? null);
    setShowModal(true);
  }

  function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.type)) {
      toast.error('Solo imágenes JPG, PNG, WEBP o GIF');
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      toast.error('La imagen debe pesar menos de 3 MB');
      return;
    }
    setAvatarFile(file);
    const reader = new FileReader();
    reader.onload = (ev) => setAvatarPreview(ev.target?.result as string);
    reader.readAsDataURL(file);
  }

  async function handleRemoveAvatar() {
    if (editingUser?.avatar) {
      try {
        const updated = await usersService.removeAvatar(editingUser.id);
        setUsers((prev) => prev.map((x) => (x.id === updated.id ? updated : x)));
        if (currentUser?.id === updated.id) refreshCurrentUser(updated);
        toast.success('Foto eliminada');
      } catch {
        toast.error('Error eliminando la foto');
      }
    }
    resetAvatarState();
  }

  function refreshCurrentUser(updated: UserDto) {
    const stored = localStorage.getItem('user');
    if (!stored) return;
    const parsed = JSON.parse(stored);
    parsed.avatar = updated.avatar;
    localStorage.setItem('user', JSON.stringify(parsed));
    // Disparamos un evento para que AuthContext se entere sin recarga.
    window.dispatchEvent(new CustomEvent('auth:user-updated', { detail: parsed }));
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
    // (SUPER_ADMIN no necesita maestra — el backend también lo permite)
    let masterToken: string | undefined;
    if (
      editingUser &&
      editingUser.role !== form.role &&
      currentUser?.role !== 'SUPER_ADMIN'
    ) {
      const token = await requireMaster(
        'update_user_role',
        `Cambiar rol de ${editingUser.firstName} ${editingUser.lastName}`,
      );
      if (!token) return;
      masterToken = token;
    }
    setSaving(true);
    try {
      let saved: UserDto;
      if (editingUser) {
        const payload: UpdateUserPayload = {
          firstName: form.firstName,
          lastName: form.lastName,
          email: form.email,
          role: form.role,
          area: TRANSVERSAL_ROLES.includes(form.role)
            ? undefined
            : (form.area || undefined),
        };
        saved = await usersService.update(editingUser.id, payload, masterToken);
        toast.success('Usuario actualizado');
      } else {
        const payload: CreateUserPayload = {
          firstName: form.firstName,
          lastName: form.lastName,
          email: form.email,
          password: form.password,
          role: form.role,
          area: TRANSVERSAL_ROLES.includes(form.role)
            ? undefined
            : (form.area || undefined),
        };
        saved = await usersService.create(payload);
        toast.success('Usuario creado');
      }
      // Si se eligió foto, subirla
      if (avatarFile) {
        try {
          saved = await usersService.uploadAvatar(saved.id, avatarFile);
        } catch (err: any) {
          toast.error(err?.response?.data?.message ?? 'Error subiendo la foto');
        }
      }
      if (editingUser) {
        setUsers((prev) => prev.map((u) => (u.id === saved.id ? saved : u)));
      } else {
        setUsers((prev) => [saved, ...prev]);
      }
      if (currentUser?.id === saved.id) refreshCurrentUser(saved);
      setShowModal(false);
      resetAvatarState();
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
    let token: string | undefined;
    if (currentUser?.role !== 'SUPER_ADMIN') {
      const t = await requireMaster('delete_user', `Eliminar usuario ${u.firstName} ${u.lastName}`);
      if (!t) return;
      token = t;
    }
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
          {roles.map((r) => (
            <option key={r.code} value={r.code}>{r.label}</option>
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
                      <div className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-brand-500 text-xs font-bold text-white">
                        {u.avatar ? (
                          <img src={u.avatar} alt="" className="h-full w-full object-cover" />
                        ) : (
                          <>{u.firstName[0]}{u.lastName[0]}</>
                        )}
                      </div>
                      <span className="font-medium text-gray-900 dark:text-white">
                        {u.firstName} {u.lastName}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-600 dark:text-gray-300">{u.email}</td>
                  <td className="px-6 py-4">
                    <span className={`badge ${getRoleBadge(u.role)}`}>
                      {roleLabel(u.role)}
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
          {/* Avatar uploader */}
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-brand-500 text-white text-xl font-semibold">
                {avatarPreview ? (
                  <img src={avatarPreview} alt="avatar" className="h-full w-full object-cover" />
                ) : (
                  <span>
                    {form.firstName?.[0]?.toUpperCase()}
                    {form.lastName?.[0]?.toUpperCase()}
                  </span>
                )}
              </div>
              {avatarPreview && (
                <button
                  type="button"
                  onClick={handleRemoveAvatar}
                  className="absolute -top-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-red-500 text-white shadow hover:bg-red-600"
                  title="Quitar foto"
                >
                  <HiOutlineX className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            <div className="flex-1">
              <button
                type="button"
                className="btn-secondary flex items-center gap-2"
                onClick={() => fileInputRef.current?.click()}
              >
                <HiOutlineCamera className="h-4 w-4" />
                {avatarPreview ? 'Cambiar foto' : 'Subir foto'}
              </button>
              <p className="mt-1 text-xs text-gray-400">
                JPG, PNG, WEBP o GIF · máx 3 MB
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                className="hidden"
                onChange={handleAvatarChange}
              />
            </div>
          </div>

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
                {roles.filter((r) => r.isActive).map((r) => (
                  <option key={r.code} value={r.code}>{r.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                Área
              </label>
              {TRANSVERSAL_ROLES.includes(form.role) ? (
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
                  {areas.filter((a) => a.isActive).map((a) => (
                    <option key={a.code} value={a.code}>{a.label}</option>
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
