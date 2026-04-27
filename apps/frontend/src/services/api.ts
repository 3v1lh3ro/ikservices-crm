import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const data = error.response?.data;
    const url: string = error.config?.url ?? '';
    const isMasterEndpoint = url.includes('/master-password/');
    const isMasterError =
      typeof data?.code === 'string' && data.code.startsWith('MASTER_');

    // 401 sólo expulsa cuando es realmente sesión inválida.
    // No expulsar en errores de contraseña maestra (verify endpoint o code MASTER_*).
    if (status === 401 && !isMasterEndpoint && !isMasterError) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  },
);

export default api;
