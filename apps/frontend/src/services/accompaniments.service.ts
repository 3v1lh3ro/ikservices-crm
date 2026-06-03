import api from './api';

export const accompanimentsService = {
  async getAll(page = 1, limit = 100) {
    const { data } = await api.get('/accompaniments', { params: { page, limit } });
    return data;
  },
  async create(payload: Record<string, unknown>) {
    const { data } = await api.post('/accompaniments', payload);
    return data;
  },
  async update(id: string, payload: Record<string, unknown>) {
    const { data } = await api.put(`/accompaniments/${id}`, payload);
    return data;
  },
  async remove(id: string, masterToken: string) {
    await api.delete(`/accompaniments/${id}`, { headers: { 'X-Master-Token': masterToken } });
  },
};
