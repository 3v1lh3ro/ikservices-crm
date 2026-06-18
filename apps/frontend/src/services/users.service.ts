import api from './api';

export interface UserDto {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
  area?: string;
  avatar?: string | null;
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

  // Lista mínima (id + nombre) para selects de asignación. No requiere permiso usuarios:ver.
  async getAssignable(): Promise<{ id: string; firstName: string; lastName: string }[]> {
    const { data } = await api.get('/users/assignable');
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

  async remove(id: string, masterToken?: string): Promise<void> {
    const headers = masterToken ? { 'X-Master-Token': masterToken } : undefined;
    await api.delete(`/users/${id}`, { headers });
  },

  async uploadAvatar(id: string, file: File): Promise<UserDto> {
    const formData = new FormData();
    formData.append('file', file);
    const { data } = await api.post(`/users/${id}/avatar`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },

  async removeAvatar(id: string): Promise<UserDto> {
    const { data } = await api.delete(`/users/${id}/avatar`);
    return data;
  },
};
