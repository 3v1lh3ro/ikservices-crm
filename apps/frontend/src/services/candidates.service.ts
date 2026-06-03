import api from './api';

export const candidatesService = {
  async getAll(page = 1, limit = 100) {
    const { data } = await api.get('/candidates', { params: { page, limit } });
    return data;
  },
  async create(payload: Record<string, unknown>) {
    const { data } = await api.post('/candidates', payload);
    return data;
  },
  async update(id: string, payload: Record<string, unknown>) {
    const { data } = await api.put(`/candidates/${id}`, payload);
    return data;
  },
  async remove(id: string, masterToken: string) {
    await api.delete(`/candidates/${id}`, { headers: { 'X-Master-Token': masterToken } });
  },
};
