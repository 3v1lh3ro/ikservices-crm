import api from './api';

export const clientsService = {
  async getAll(page = 1, limit = 20) {
    const { data } = await api.get('/clients', { params: { page, limit } });
    return data;
  },

  async getById(id: string) {
    const { data } = await api.get(`/clients/${id}`);
    return data;
  },

  async create(clientData: Record<string, unknown>) {
    const { data } = await api.post('/clients', clientData);
    return data;
  },

  async update(id: string, clientData: Record<string, unknown>) {
    const { data } = await api.put(`/clients/${id}`, clientData);
    return data;
  },

  async delete(id: string, masterToken: string) {
    await api.delete(`/clients/${id}`, { headers: { 'X-Master-Token': masterToken } });
  },
};
