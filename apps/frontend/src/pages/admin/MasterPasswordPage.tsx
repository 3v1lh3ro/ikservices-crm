import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { HiOutlineKey, HiOutlineShieldCheck, HiOutlineExclamation } from 'react-icons/hi';
import { masterPasswordService } from '../../services/master-password.service';

export default function MasterPasswordPage() {
  const [loading, setLoading] = useState(true);
  const [configured, setConfigured] = useState(false);
  const [saving, setSaving] = useState(false);

  // Setup form
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');

  // Change form
  const [oldPwd, setOldPwd] = useState('');
  const [changeNew, setChangeNew] = useState('');
  const [changeConfirm, setChangeConfirm] = useState('');

  // Reset form (olvidé la contraseña maestra)
  const [resetMode, setResetMode] = useState(false);
  const [accountPwd, setAccountPwd] = useState('');

  useEffect(() => {
    masterPasswordService.status()
      .then((s) => setConfigured(s.configured))
      .catch(() => toast.error('Error consultando estado'))
      .finally(() => setLoading(false));
  }, []);

  async function handleSetup(e: React.FormEvent) {
    e.preventDefault();
    if (newPwd.length < 8) return toast.error('Mínimo 8 caracteres');
    if (newPwd !== confirmPwd) return toast.error('Las contraseñas no coinciden');
    setSaving(true);
    try {
      await masterPasswordService.setup(newPwd);
      toast.success('Contraseña maestra configurada');
      setConfigured(true);
      setNewPwd(''); setConfirmPwd('');
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? 'Error al configurar');
    } finally {
      setSaving(false);
    }
  }

  async function handleChange(e: React.FormEvent) {
    e.preventDefault();
    if (changeNew.length < 8) return toast.error('Mínimo 8 caracteres');
    if (changeNew !== changeConfirm) return toast.error('Las contraseñas no coinciden');
    setSaving(true);
    try {
      await masterPasswordService.change(oldPwd, changeNew);
      toast.success('Contraseña maestra actualizada');
      setOldPwd(''); setChangeNew(''); setChangeConfirm('');
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? 'Error al cambiar');
    } finally {
      setSaving(false);
    }
  }

  async function handleReset(e: React.FormEvent) {
    e.preventDefault();
    if (!accountPwd) return toast.error('Ingresa tu contraseña de inicio de sesión');
    setSaving(true);
    try {
      await masterPasswordService.reset(accountPwd);
      toast.success('Contraseña maestra restablecida. Configura una nueva.');
      setConfigured(false);
      setResetMode(false);
      setAccountPwd('');
      setOldPwd(''); setChangeNew(''); setChangeConfirm('');
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? 'Error al restablecer');
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div className="flex h-48 items-center justify-center text-gray-400">Cargando...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Contraseña Maestra</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Contraseña requerida para acciones críticas: eliminar registros, cambiar roles, reportes financieros
        </p>
      </div>

      {/* Status */}
      <div className={`card flex items-center gap-3 ${configured ? 'border-green-200 bg-green-50 dark:bg-green-500/10' : 'border-amber-200 bg-amber-50 dark:bg-amber-500/10'}`}>
        {configured ? (
          <HiOutlineShieldCheck className="h-6 w-6 shrink-0 text-green-600" />
        ) : (
          <HiOutlineExclamation className="h-6 w-6 shrink-0 text-amber-600" />
        )}
        <div>
          <p className="font-semibold text-gray-900 dark:text-white">
            {configured ? 'Configurada' : 'No configurada'}
          </p>
          <p className="text-sm text-gray-600 dark:text-gray-300">
            {configured
              ? 'La contraseña maestra está activa. Acciones críticas la requerirán.'
              : 'Debes configurar la contraseña maestra antes de poder ejecutar acciones críticas.'}
          </p>
        </div>
      </div>

      {!configured ? (
        <form onSubmit={handleSetup} className="card space-y-4 max-w-md">
          <div className="flex items-center gap-2">
            <HiOutlineKey className="h-5 w-5 text-brand-500" />
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Configurar por primera vez</h2>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Nueva contraseña maestra *
            </label>
            <input type="password" className="input" value={newPwd} onChange={(e) => setNewPwd(e.target.value)} required minLength={8} placeholder="Mínimo 8 caracteres" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Confirmar *
            </label>
            <input type="password" className="input" value={confirmPwd} onChange={(e) => setConfirmPwd(e.target.value)} required />
          </div>
          <button type="submit" className="btn-primary w-full disabled:opacity-50" disabled={saving}>
            {saving ? 'Configurando...' : 'Configurar contraseña maestra'}
          </button>
        </form>
      ) : resetMode ? (
        <form onSubmit={handleReset} className="card space-y-4 max-w-md border-amber-200 bg-amber-50 dark:bg-amber-500/10">
          <div className="flex items-center gap-2">
            <HiOutlineExclamation className="h-5 w-5 text-amber-600" />
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Restablecer contraseña maestra</h2>
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-300">
            Si nadie recuerda la contraseña maestra actual, confirma tu identidad con tu
            contraseña de inicio de sesión. Se borrará la contraseña maestra y podrás
            configurar una nueva desde cero.
          </p>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Tu contraseña de inicio de sesión *
            </label>
            <input type="password" className="input" value={accountPwd} onChange={(e) => setAccountPwd(e.target.value)} required autoComplete="current-password" />
          </div>
          <div className="flex gap-2">
            <button type="button" className="btn-secondary w-full" onClick={() => { setResetMode(false); setAccountPwd(''); }} disabled={saving}>
              Cancelar
            </button>
            <button type="submit" className="btn-primary w-full disabled:opacity-50" disabled={saving}>
              {saving ? 'Restableciendo...' : 'Restablecer'}
            </button>
          </div>
        </form>
      ) : (
        <form onSubmit={handleChange} className="card space-y-4 max-w-md">
          <div className="flex items-center gap-2">
            <HiOutlineKey className="h-5 w-5 text-brand-500" />
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Cambiar contraseña maestra</h2>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Contraseña actual *
            </label>
            <input type="password" className="input" value={oldPwd} onChange={(e) => setOldPwd(e.target.value)} required />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Nueva contraseña *
            </label>
            <input type="password" className="input" value={changeNew} onChange={(e) => setChangeNew(e.target.value)} required minLength={8} placeholder="Mínimo 8 caracteres" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Confirmar nueva *
            </label>
            <input type="password" className="input" value={changeConfirm} onChange={(e) => setChangeConfirm(e.target.value)} required />
          </div>
          <button type="submit" className="btn-primary w-full disabled:opacity-50" disabled={saving}>
            {saving ? 'Cambiando...' : 'Cambiar contraseña maestra'}
          </button>
          <button type="button" className="w-full text-sm text-amber-700 hover:underline dark:text-amber-400" onClick={() => setResetMode(true)}>
            ¿Olvidaste la contraseña maestra? Restablecer
          </button>
        </form>
      )}
    </div>
  );
}
