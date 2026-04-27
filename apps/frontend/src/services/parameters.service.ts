import api from './api';

export interface RoleParam {
  id: string;
  code: string;
  label: string;
  area: string | null;
  isSystem: boolean;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface AreaParam {
  id: string;
  code: string;
  label: string;
  isSystem: boolean;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateRolePayload {
  code: string;
  label: string;
  area?: string;
  sortOrder?: number;
}

export interface UpdateRolePayload {
  label?: string;
  area?: string;
  isActive?: boolean;
  sortOrder?: number;
}

export interface CreateAreaPayload {
  code: string;
  label: string;
  sortOrder?: number;
}

export interface UpdateAreaPayload {
  label?: string;
  isActive?: boolean;
  sortOrder?: number;
}

export const parametersService = {
  // ----- Roles -----
  async listRoles(activeOnly = false): Promise<RoleParam[]> {
    const { data } = await api.get('/parameters/roles', {
      params: activeOnly ? { activeOnly: 'true' } : {},
    });
    return data;
  },

  async createRole(payload: CreateRolePayload): Promise<RoleParam> {
    const { data } = await api.post('/parameters/roles', payload);
    return data;
  },

  async updateRole(id: string, payload: UpdateRolePayload): Promise<RoleParam> {
    const { data } = await api.put(`/parameters/roles/${id}`, payload);
    return data;
  },

  async removeRole(id: string): Promise<void> {
    await api.delete(`/parameters/roles/${id}`);
  },

  // ----- Áreas -----
  async listAreas(activeOnly = false): Promise<AreaParam[]> {
    const { data } = await api.get('/parameters/areas', {
      params: activeOnly ? { activeOnly: 'true' } : {},
    });
    return data;
  },

  async createArea(payload: CreateAreaPayload): Promise<AreaParam> {
    const { data } = await api.post('/parameters/areas', payload);
    return data;
  },

  async updateArea(id: string, payload: UpdateAreaPayload): Promise<AreaParam> {
    const { data } = await api.put(`/parameters/areas/${id}`, payload);
    return data;
  },

  async removeArea(id: string): Promise<void> {
    await api.delete(`/parameters/areas/${id}`);
  },
};
