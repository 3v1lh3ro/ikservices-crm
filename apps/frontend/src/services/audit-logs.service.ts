import api from './api';

export interface AuditLogDto {
  id: string;
  userId: string | null;
  userEmail: string | null;
  userName: string | null;
  action: string;
  entityType: string;
  entityId: string | null;
  entityName: string | null;
  details: Record<string, any> | null;
  ipAddress: string | null;
  status: string;
  createdAt: string;
}

export interface AuditLogsFilter {
  userId?: string;
  action?: string;
  entityType?: string;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  limit?: number;
}

export interface AuditLogsResponse {
  data: AuditLogDto[];
  total: number;
  page: number;
  limit: number;
}

export const auditLogsService = {
  async getAll(filters: AuditLogsFilter = {}): Promise<AuditLogsResponse> {
    const params = new URLSearchParams();
    if (filters.userId) params.set('userId', filters.userId);
    if (filters.action) params.set('action', filters.action);
    if (filters.entityType) params.set('entityType', filters.entityType);
    if (filters.dateFrom) params.set('dateFrom', filters.dateFrom);
    if (filters.dateTo) params.set('dateTo', filters.dateTo);
    if (filters.page) params.set('page', String(filters.page));
    if (filters.limit) params.set('limit', String(filters.limit));
    const { data } = await api.get(`/audit-logs?${params.toString()}`);
    return data;
  },
};
