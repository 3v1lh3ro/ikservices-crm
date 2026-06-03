import api from './api';

export const thirdPartiesService = {
  async getAll(page = 1, limit = 100) {
    const { data } = await api.get('/third-parties', { params: { page, limit } });
    return data;
  },
  async create(payload: Record<string, unknown>) {
    const { data } = await api.post('/third-parties', payload);
    return data;
  },
  async update(id: string, payload: Record<string, unknown>) {
    const { data } = await api.put(`/third-parties/${id}`, payload);
    return data;
  },
  async remove(id: string, masterToken: string) {
    await api.delete(`/third-parties/${id}`, { headers: { 'X-Master-Token': masterToken } });
  },
};
