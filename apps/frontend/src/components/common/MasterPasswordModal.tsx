import { useState } from 'react';
import toast from 'react-hot-toast';
import { HiOutlineKey } from 'react-icons/hi';
import Modal from './Modal';
import { masterPasswordService } from '../../services/master-password.service';

interface Props {
  open: boolean;
  action: string;
  actionLabel: string;
  onClose: () => void;
  onConfirmed: (token: string) => void;
}

export default function MasterPasswordModal({ open, action, actionLabel, onClose, onConfirmed }: Props) {
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleConfirm(e: React.FormEvent) {
    e.preventDefault();
    if (!password) return;
    setLoading(true);
    try {
      const token = await masterPasswordService.verify(password, action);
      onConfirmed(token);
      setPassword('');
      onClose();
    } catch (err: any) {
      toast.error(err?.response?.data?.message ?? 'Contraseña maestra incorrecta');
    } finally {
      setLoading(false);
    }
  }

  function handleClose() {
    setPassword('');
    onClose();
  }

  return (
    <Modal open={open} onClose={handleClose} title="Contraseña maestra" size="sm">
      <form onSubmit={handleConfirm} className="space-y-4">
        <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
          <HiOutlineKey className="h-5 w-5 shrink-0 mt-0.5" />
          <div>
            <p className="font-medium">Acción crítica</p>
            <p className="text-xs mt-0.5">
              Esta acción ({actionLabel}) requiere la contraseña maestra del sistema.
            </p>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
            Contraseña maestra
          </label>
          <input
            type="password"
            className="input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoFocus
            required
          />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button type="button" className="btn-secondary" onClick={handleClose}>
            Cancelar
          </button>
          <button type="submit" className="btn-primary disabled:opacity-50" disabled={loading}>
            {loading ? 'Validando...' : 'Confirmar'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
