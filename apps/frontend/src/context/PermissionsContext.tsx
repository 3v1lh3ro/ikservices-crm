import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { useAuth } from './AuthContext';
import { permissionsService } from '../services/permissions.service';

interface PermissionsContextValue {
  can: (module: string, action: string) => boolean;
  loading: boolean;
}

const PermissionsContext = createContext<PermissionsContextValue>({
  can: () => false,
  loading: true,
});

export function PermissionsProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [permissions, setPermissions] = useState<Record<string, Record<string, boolean>>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    if (user.role === 'SUPER_ADMIN') {
      setLoading(false);
      return;
    }
    permissionsService.getByRole(user.role)
      .then((rp) => { if (rp) setPermissions(rp.permissions); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user]);

  const can = (module: string, action: string): boolean => {
    if (!user) return false;
    if (user.role === 'SUPER_ADMIN') return true;
    return permissions[module]?.[action] === true;
  };

  return (
    <PermissionsContext.Provider value={{ can, loading }}>
      {children}
    </PermissionsContext.Provider>
  );
}

export function usePermissions() {
  return useContext(PermissionsContext);
}
