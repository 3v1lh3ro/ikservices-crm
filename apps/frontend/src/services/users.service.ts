import api from './api';

export interface UserDto {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  area?: string;
  isActive: boolean;
  createdAt: string;
}

export interface CreateUserPayload {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role: string;
  area?: string;
}

export interface UpdateUserPayload {
  firstName?: string;
  lastName?: string;
  email?: string;
  role?: string;
  area?: string;
}

export const usersService = {
  async getAll(): Promise<UserDto[]> {
    const { data } = await api.get('/users');
    return data;
  },

  async getById(id: string): Promise<UserDto> {
    const { data } = await api.get(`/users/${id}`);
    return data;
  },

  async create(payload: CreateUserPayload): Promise<UserDto> {
    const { data } = await api.post('/users', payload);
    return data;
  },

  async update(id: string, payload: UpdateUserPayload, masterToken?: string): Promise<UserDto> {
    const headers = masterToken ? { 'X-Master-Token': masterToken } : undefined;
    const { data } = await api.put(`/users/${id}`, payload, { headers });
    return data;
  },

  async changePassword(id: string, password: string): Promise<void> {
    await api.put(`/users/${id}/password`, { password });
  },

  async toggleActive(id: string): Promise<UserDto> {
    const { data } = await api.patch(`/users/${id}/toggle-active`);
    return data;
  },

  async remove(id: string, masterToken: string): Promise<void> {
    await api.delete(`/users/${id}`, { headers: { 'X-Master-Token': masterToken } });
  },
};
