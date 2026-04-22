import { createContext, useContext, useRef, useState, ReactNode } from 'react';
import MasterPasswordModal from '../components/common/MasterPasswordModal';

type Resolver = (token: string | null) => void;

interface MasterPasswordContextValue {
  requireMaster: (action: string, label: string) => Promise<string | null>;
}

const MasterPasswordContext = createContext<MasterPasswordContextValue>({
  requireMaster: async () => null,
});

export function MasterPasswordProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [action, setAction] = useState('');
  const [label, setLabel] = useState('');
  const resolverRef = useRef<Resolver | null>(null);

  const requireMaster = (act: string, lbl: string): Promise<string | null> => {
    setAction(act);
    setLabel(lbl);
    setOpen(true);
    return new Promise<string | null>((resolve) => {
      resolverRef.current = resolve;
    });
  };

  const handleConfirmed = (token: string) => {
    resolverRef.current?.(token);
    resolverRef.current = null;
  };

  const handleClose = () => {
    setOpen(false);
    resolverRef.current?.(null);
    resolverRef.current = null;
  };

  return (
    <MasterPasswordContext.Provider value={{ requireMaster }}>
      {children}
      <MasterPasswordModal
        open={open}
        action={action}
        actionLabel={label}
        onClose={handleClose}
        onConfirmed={handleConfirmed}
      />
    </MasterPasswordContext.Provider>
  );
}

export function useMasterPassword() {
  return useContext(MasterPasswordContext);
}
