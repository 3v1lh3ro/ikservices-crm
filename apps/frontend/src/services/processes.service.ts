import api from './api';

export const processesService = {
  async getAll(page = 1, limit = 20) {
    const { data } = await api.get('/processes', { params: { page, limit } });
    return data;
  },

  async getById(id: string) {
    const { data } = await api.get(`/processes/${id}`);
    return data;
  },

  async getByClient(clientId: string) {
    const { data } = await api.get(`/processes/client/${clientId}`);
    return data;
  },

  async create(processData: Record<string, unknown>) {
    const { data } = await api.post('/processes', processData);
    return data;
  },

  async update(id: string, processData: Record<string, unknown>) {
    const { data } = await api.put(`/processes/${id}`, processData);
    return data;
  },
};
