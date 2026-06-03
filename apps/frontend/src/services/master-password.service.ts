import api from './api';

export const masterPasswordService = {
  async status(): Promise<{ configured: boolean }> {
    const { data } = await api.get('/master-password/status');
    return data;
  },

  async setup(password: string): Promise<void> {
    await api.post('/master-password/setup', { password });
  },

  async change(oldPassword: string, newPassword: string): Promise<void> {
    await api.put('/master-password/change', { oldPassword, newPassword });
  },

  async reset(accountPassword: string): Promise<void> {
    await api.post('/master-password/reset', { password: accountPassword });
  },

  async verify(password: string, action: string): Promise<string> {
    const { data } = await api.post('/master-password/verify', { password, action });
    return data.token;
  },
};
