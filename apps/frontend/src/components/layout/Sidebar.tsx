import { useEffect, useRef } from 'react';
import { NavLink } from 'react-router-dom';
import {
  HiOutlineHome,
  HiOutlineUsers,
  HiOutlineCog,
  HiOutlineClipboardList,
  HiOutlineFolder,
  HiOutlineX,
  HiOutlineUserGroup,
  HiOutlineShieldCheck,
  HiOutlineKey,
  HiOutlineLockClosed,
  HiOutlineCash,
  HiOutlineInboxIn,
  HiOutlineMap,
  HiOutlineAdjustments,
  HiOutlineDocumentText,
  HiOutlineIdentification,
  HiOutlineOfficeBuilding,
  HiOutlineChatAlt2,
  HiOutlineBriefcase,
} from 'react-icons/hi';
import { useAuth } from '../../context/AuthContext';
import { usePermissions } from '../../context/PermissionsContext';

interface SidebarProps {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  sidebarCollapsed: boolean;
}

const mainMenu = [
  { path: '/dashboard', label: 'Dashboard', icon: HiOutlineHome, module: 'dashboard' },
  { path: '/clients', label: 'Clientes', icon: HiOutlineUsers, module: 'clientes' },
  { path: '/processes', label: 'Procesos', icon: HiOutlineCog, module: 'procesos' },
  { path: '/activities', label: 'Actividades', icon: HiOutlineClipboardList, module: 'actividades' },
  { path: '/documents', label: 'Documentos', icon: HiOutlineFolder, module: 'documentos' },
  { path: '/finances', label: 'Finanzas', icon: HiOutlineCash, module: 'finanzas' },
  { path: '/electronic-invoices', label: 'Recepción FE', icon: HiOutlineInboxIn, module: 'finanzas' },
  { path: '/crc-reports', label: 'Reportes CRC', icon: HiOutlineMap, module: 'reportes_crc' },
];

const legalMenu = [
  { path: '/legal/contracts', label: 'Contratos', icon: HiOutlineDocumentText, module: 'contratos' },
  { path: '/legal/candidates', label: 'Hojas de vida', icon: HiOutlineIdentification, module: 'candidatos' },
  { path: '/legal/third-parties', label: 'Terceros', icon: HiOutlineOfficeBuilding, module: 'terceros' },
  { path: '/legal/consultations', label: 'Asesorías', icon: HiOutlineChatAlt2, module: 'asesorias' },
  { path: '/legal/accompaniments', label: 'Acompañamientos', icon: HiOutlineBriefcase, module: 'acompanamientos' },
];

const adminMenu = [
  { path: '/admin/users', label: 'Usuarios', icon: HiOutlineUserGroup, module: 'usuarios' },
  { path: '/admin/permissions', label: 'Permisos', icon: HiOutlineKey, module: 'permisos' },
  { path: '/admin/parameters', label: 'Parametrización', icon: HiOutlineAdjustments, adminOnly: true },
  { path: '/admin/master-password', label: 'Contraseña Maestra', icon: HiOutlineLockClosed, adminOnly: true },
  { path: '/admin/audit-logs', label: 'Logs de Auditoría', icon: HiOutlineShieldCheck, module: 'auditoria' },
];

export default function Sidebar({ sidebarOpen, setSidebarOpen, sidebarCollapsed }: SidebarProps) {
  const sidebarRef = useRef<HTMLDivElement>(null);
  const { user } = useAuth();
  const { can } = usePermissions();
  const isManager = user?.role === 'SUPER_ADMIN' || user?.role === 'GERENTE';

  const visibleMain = mainMenu.filter(item => can(item.module, 'ver'));
  const visibleLegal = legalMenu.filter(item => can(item.module, 'ver'));
  const visibleAdmin = adminMenu.filter(item => {
    if (item.adminOnly) return isManager;
    return can(item.module!, 'ver');
  });

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (sidebarRef.current && !sidebarRef.current.contains(e.target as Node)) {
        setSidebarOpen(false);
      }
    };
    if (sidebarOpen) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [sidebarOpen, setSidebarOpen]);

  const collapsed = sidebarCollapsed; // shorthand for desktop collapsed state

  return (
    <>
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" />
      )}
      <aside
        ref={sidebarRef}
        className={`
          fixed left-0 top-0 z-50 flex h-screen flex-col overflow-y-auto overflow-x-hidden
          border-r border-gray-200 bg-white
          dark:border-dark-300 dark:bg-dark-100
          transition-all duration-300 ease-in-out
          lg:static
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          ${collapsed ? 'lg:w-20' : 'lg:w-72'}
          w-72
        `}
      >
        {/* Logo */}
        <div className={`flex items-center border-b border-gray-200 dark:border-dark-300 transition-all duration-300 ${collapsed ? 'lg:justify-center px-0 py-5' : 'justify-between px-6 py-5'}`}>
          <div className={`flex items-center gap-3 ${collapsed ? 'lg:gap-0' : ''}`}>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-500">
              <span className="text-lg font-bold text-white">IK</span>
            </div>
            <div className={`transition-all duration-200 ${collapsed ? 'lg:hidden' : ''}`}>
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">IKServices</h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">CRM Integral</p>
            </div>
          </div>
          <button
            className={`lg:hidden text-gray-500 hover:text-gray-700 dark:text-gray-400 ${collapsed ? '' : ''}`}
            onClick={() => setSidebarOpen(false)}
          >
            <HiOutlineX className="h-6 w-6" />
          </button>
        </div>

        {/* Navigation */}
        <nav className={`flex-1 py-6 space-y-6 ${collapsed ? 'px-2' : 'px-4'}`}>
          {/* Main menu */}
          <div>
            {!collapsed && (
              <p className="mb-3 px-4 text-xs font-semibold uppercase text-gray-400 dark:text-gray-500">
                Menú
              </p>
            )}
            <ul className="space-y-1">
              {visibleMain.map((item) => (
                <li key={item.path}>
                  <NavLink
                    to={item.path}
                    title={collapsed ? item.label : undefined}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors
                      ${collapsed ? 'lg:justify-center lg:px-2' : ''}
                      ${isActive
                        ? 'bg-brand-500/10 text-brand-500 dark:bg-brand-500/20'
                        : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-dark-300 dark:hover:text-white'
                      }`
                    }
                    onClick={() => setSidebarOpen(false)}
                  >
                    <item.icon className="h-5 w-5 shrink-0" />
                    <span className={`transition-all duration-200 ${collapsed ? 'lg:hidden' : ''}`}>
                      {item.label}
                    </span>
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>

          {/* Jurídica */}
          {visibleLegal.length > 0 && (
            <div>
              {!collapsed && (
                <p className="mb-3 px-4 text-xs font-semibold uppercase text-gray-400 dark:text-gray-500">
                  Jurídica
                </p>
              )}
              {collapsed && (
                <div className="mx-auto mb-3 h-px w-8 bg-gray-200 dark:bg-dark-300" />
              )}
              <ul className="space-y-1">
                {visibleLegal.map((item) => (
                  <li key={item.path}>
                    <NavLink
                      to={item.path}
                      title={collapsed ? item.label : undefined}
                      className={({ isActive }) =>
                        `flex items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors
                        ${collapsed ? 'lg:justify-center lg:px-2' : ''}
                        ${isActive
                          ? 'bg-brand-500/10 text-brand-500 dark:bg-brand-500/20'
                          : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-dark-300 dark:hover:text-white'
                        }`
                      }
                      onClick={() => setSidebarOpen(false)}
                    >
                      <item.icon className="h-5 w-5 shrink-0" />
                      <span className={`transition-all duration-200 ${collapsed ? 'lg:hidden' : ''}`}>
                        {item.label}
                      </span>
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Admin menu — MANAGER only */}
          {isManager && visibleAdmin.length > 0 && (
            <div>
              {!collapsed && (
                <p className="mb-3 px-4 text-xs font-semibold uppercase text-gray-400 dark:text-gray-500">
                  Administración
                </p>
              )}
              {collapsed && (
                <div className="mx-auto mb-3 h-px w-8 bg-gray-200 dark:bg-dark-300" />
              )}
              <ul className="space-y-1">
                {visibleAdmin.map((item) => (
                  <li key={item.path}>
                    <NavLink
                      to={item.path}
                      title={collapsed ? item.label : undefined}
                      className={({ isActive }) =>
                        `flex items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors
                        ${collapsed ? 'lg:justify-center lg:px-2' : ''}
                        ${isActive
                          ? 'bg-brand-500/10 text-brand-500 dark:bg-brand-500/20'
                          : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-300 dark:hover:bg-dark-300 dark:hover:text-white'
                        }`
                      }
                      onClick={() => setSidebarOpen(false)}
                    >
                      <item.icon className="h-5 w-5 shrink-0" />
                      <span className={`transition-all duration-200 ${collapsed ? 'lg:hidden' : ''}`}>
                        {item.label}
                      </span>
                    </NavLink>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </nav>

        {/* Footer */}
        <div className={`border-t border-gray-200 dark:border-dark-300 py-4 ${collapsed ? 'px-2 text-center' : 'px-6'}`}>
          <p className={`text-xs text-gray-400 dark:text-gray-500 ${collapsed ? 'lg:hidden' : ''}`}>
            IKServices CRM v1.0
          </p>
          {collapsed && (
            <div className="hidden lg:flex justify-center">
              <div className="h-1.5 w-1.5 rounded-full bg-gray-300 dark:bg-dark-300" />
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
