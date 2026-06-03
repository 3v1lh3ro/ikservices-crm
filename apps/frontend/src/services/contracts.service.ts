import api from './api';

export const contractsService = {
  async getAll(page = 1, limit = 50) {
    const { data } = await api.get('/contracts', { params: { page, limit } });
    return data;
  },

  async getById(id: string) {
    const { data } = await api.get(`/contracts/${id}`);
    return data;
  },

  async create(payload: Record<string, unknown>) {
    const { data } = await api.post('/contracts', payload);
    return data;
  },

  async update(id: string, payload: Record<string, unknown>) {
    const { data } = await api.put(`/contracts/${id}`, payload);
    return data;
  },

  async remove(id: string, masterToken: string) {
    await api.delete(`/contracts/${id}`, { headers: { 'X-Master-Token': masterToken } });
  },
};
