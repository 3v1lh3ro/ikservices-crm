import api from './api';

export const consultationsService = {
  async getAll(page = 1, limit = 100) {
    const { data } = await api.get('/consultations', { params: { page, limit } });
    return data;
  },
  async create(payload: Record<string, unknown>) {
    const { data } = await api.post('/consultations', payload);
    return data;
  },
  async update(id: string, payload: Record<string, unknown>) {
    const { data } = await api.put(`/consultations/${id}`, payload);
    return data;
  },
  async remove(id: string, masterToken: string) {
    await api.delete(`/consultations/${id}`, { headers: { 'X-Master-Token': masterToken } });
  },
};
