import { useAuth } from '../../context/AuthContext';

const stats = [
  { label: 'Clientes Activos', value: '0', color: 'text-green-500' },
  { label: 'Procesos en Curso', value: '0', color: 'text-brand-500' },
  { label: 'Actividades Pendientes', value: '0', color: 'text-yellow-500' },
  { label: 'Documentos Vencidos', value: '0', color: 'text-red-500' },
];

export default function DashboardPage() {
  const { user } = useAuth();

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Bienvenido, {user?.firstName}
        </h1>
        <p className="text-gray-500 dark:text-gray-400">
          Resumen general del CRM IKServices
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="card">
            <p className="text-sm text-gray-500 dark:text-gray-400">{stat.label}</p>
            <p className={`mt-2 text-3xl font-bold ${stat.color}`}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Quick actions */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card">
          <h3 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
            Actividades Recientes
          </h3>
          <p className="text-gray-500 dark:text-gray-400">
            No hay actividades recientes
          </p>
        </div>
        <div className="card">
          <h3 className="mb-4 text-lg font-semibold text-gray-900 dark:text-white">
            Procesos Proximos a Vencer
          </h3>
          <p className="text-gray-500 dark:text-gray-400">
            No hay procesos proximos a vencer
          </p>
        </div>
      </div>
    </div>
  );
}
