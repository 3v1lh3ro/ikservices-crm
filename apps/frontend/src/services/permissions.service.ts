import api from './api';

export interface RolePermissions {
  id: string;
  role: string;
  permissions: Record<string, Record<string, boolean>>;
  updatedAt: string;
}

export const permissionsService = {
  async getAll(): Promise<RolePermissions[]> {
    const { data } = await api.get('/permissions');
    return data;
  },

  async getByRole(role: string): Promise<RolePermissions | null> {
    const { data } = await api.get(`/permissions/${role}`);
    return data;
  },

  async updateRole(role: string, permissions: Record<string, Record<string, boolean>>): Promise<RolePermissions> {
    const { data } = await api.put(`/permissions/${role}`, { permissions });
    return data;
  },

  async resetToDefaults(role: string): Promise<RolePermissions> {
    const { data } = await api.post(`/permissions/${role}/reset`);
    return data;
  },
};
