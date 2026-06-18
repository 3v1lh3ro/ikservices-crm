import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAuth } from './context/AuthContext';
import AdminLayout from './components/layout/AdminLayout';
import LoginPage from './pages/auth/LoginPage';
import DashboardPage from './pages/dashboard/DashboardPage';
import ClientsListPage from './pages/clients/ClientsListPage';
import ClientDetailPage from './pages/clients/ClientDetailPage';
import ProcessesListPage from './pages/processes/ProcessesListPage';
import ActivitiesListPage from './pages/activities/ActivitiesListPage';
import DocumentsListPage from './pages/documents/DocumentsListPage';
import FinancesPage from './pages/finances/FinancesPage';
import ElectronicInvoicesPage from './pages/finances/ElectronicInvoicesPage';
import CrcReportsListPage from './pages/crc-reports/CrcReportsListPage';
import CrcReportFormPage from './pages/crc-reports/CrcReportFormPage';
import ContractsListPage from './pages/contracts/ContractsListPage';
import CandidatesListPage from './pages/candidates/CandidatesListPage';
import ThirdPartiesListPage from './pages/third-parties/ThirdPartiesListPage';
import ConsultationsListPage from './pages/consultations/ConsultationsListPage';
import AccompanimentsListPage from './pages/accompaniments/AccompanimentsListPage';
import UsersPage from './pages/admin/UsersPage';
import AuditLogsPage from './pages/admin/AuditLogsPage';
import RolePermissionsPage from './pages/admin/RolePermissionsPage';
import MasterPasswordPage from './pages/admin/MasterPasswordPage';
import ParametersPage from './pages/admin/ParametersPage';

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex h-screen items-center justify-center">Cargando...</div>;
  return user ? <>{children}</> : <Navigate to="/login" />;
}

function AdminRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="flex h-screen items-center justify-center">Cargando...</div>;
  if (!user) return <Navigate to="/login" />;
  if (!['SUPER_ADMIN', 'GERENTE'].includes(user.role)) return <Navigate to="/dashboard" />;
  return <>{children}</>;
}

export default function App() {
  return (
    <>
      <Toaster position="top-right" />
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/*"
          element={
            <PrivateRoute>
              <AdminLayout>
                <Routes>
                  <Route path="/" element={<Navigate to="/dashboard" />} />
                  <Route path="/dashboard" element={<DashboardPage />} />
                  <Route path="/clients" element={<ClientsListPage />} />
                  <Route path="/clients/:id" element={<ClientDetailPage />} />
                  <Route path="/processes" element={<ProcessesListPage />} />
                  <Route path="/activities" element={<ActivitiesListPage />} />
                  <Route path="/documents" element={<DocumentsListPage />} />
                  <Route path="/finances" element={<FinancesPage />} />
                  <Route path="/electronic-invoices" element={<ElectronicInvoicesPage />} />
                  <Route path="/crc-reports" element={<CrcReportsListPage />} />
                  <Route path="/crc-reports/new" element={<CrcReportFormPage />} />
                  <Route path="/crc-reports/:id" element={<CrcReportFormPage />} />
                  <Route path="/legal/contracts" element={<ContractsListPage />} />
                  <Route path="/legal/candidates" element={<CandidatesListPage />} />
                  <Route path="/legal/third-parties" element={<ThirdPartiesListPage />} />
                  <Route path="/legal/consultations" element={<ConsultationsListPage />} />
                  <Route path="/legal/accompaniments" element={<AccompanimentsListPage />} />
                  <Route
                    path="/admin/users"
                    element={
                      <AdminRoute>
                        <UsersPage />
                      </AdminRoute>
                    }
                  />
                  <Route
                    path="/admin/audit-logs"
                    element={
                      <AdminRoute>
                        <AuditLogsPage />
                      </AdminRoute>
                    }
                  />
                  <Route
                    path="/admin/permissions"
                    element={
                      <AdminRoute>
                        <RolePermissionsPage />
                      </AdminRoute>
                    }
                  />
                  <Route
                    path="/admin/master-password"
                    element={
                      <AdminRoute>
                        <MasterPasswordPage />
                      </AdminRoute>
                    }
                  />
                  <Route
                    path="/admin/parameters"
                    element={
                      <AdminRoute>
                        <ParametersPage />
                      </AdminRoute>
                    }
                  />
                </Routes>
              </AdminLayout>
            </PrivateRoute>
          }
        />
      </Routes>
    </>
  );
}
