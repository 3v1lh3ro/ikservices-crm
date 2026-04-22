import api from './api';

export interface Payment {
  id: string;
  concept: string;
  amount: string;
  paidAmount: string;
  status: 'PENDING' | 'PARTIAL' | 'PAID' | 'OVERDUE' | 'CANCELLED';
  dueDate: string;
  paidDate: string | null;
  receiptFile: string | null;
  notes: string | null;
  clientId: string;
  client?: { id: string; fullName: string };
  processId: string | null;
  process?: { id: string; name: string } | null;
  registeredById: string | null;
  createdAt: string;
}

export interface CarteraEntry {
  clientId: string;
  clientName: string;
  totalPending: number;
  totalOverdue: number;
  nextDueDate: string | null;
  status: 'GREEN' | 'YELLOW' | 'RED';
  paymentsCount: number;
}

export interface CreatePaymentPayload {
  concept: string;
  amount: string;
  paidAmount?: string;
  status?: string;
  dueDate: string;
  paidDate?: string;
  notes?: string;
  clientId: string;
  processId?: string;
}

export const paymentsService = {
  async getAll(filters: { clientId?: string; processId?: string; status?: string; page?: number } = {}) {
    const { data } = await api.get('/payments', { params: filters });
    return data as { data: Payment[]; total: number; page: number; limit: number; totalPages: number };
  },

  async getById(id: string): Promise<Payment> {
    const { data } = await api.get(`/payments/${id}`);
    return data;
  },

  async create(payload: CreatePaymentPayload): Promise<Payment> {
    const { data } = await api.post('/payments', payload);
    return data;
  },

  async update(id: string, payload: Partial<CreatePaymentPayload>): Promise<Payment> {
    const { data } = await api.put(`/payments/${id}`, payload);
    return data;
  },

  async registerPayment(id: string, paidAmount: string, receiptFile?: string): Promise<Payment> {
    const { data } = await api.patch(`/payments/${id}/register-payment`, { paidAmount, receiptFile });
    return data;
  },

  async remove(id: string, masterToken: string): Promise<void> {
    await api.delete(`/payments/${id}`, { headers: { 'X-Master-Token': masterToken } });
  },

  async getCartera(): Promise<CarteraEntry[]> {
    const { data } = await api.get('/payments/cartera');
    return data;
  },

  async updateOverdue(): Promise<{ affected: number }> {
    const { data } = await api.post('/payments/update-overdue');
    return data;
  },
};
