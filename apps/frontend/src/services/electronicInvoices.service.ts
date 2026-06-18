import api from './api';

export interface ElectronicInvoiceLine {
  id: string;
  lineNumber: number;
  code: string | null;
  standardCode: string | null;
  description: string;
  unit: string | null;
  quantity: string;
  unitPrice: string;
  lineTotal: string;
  discount: string;
  iva: string;
  ivaRate: string;
  inc: string;
}

export interface ElectronicInvoice {
  id: string;
  direction: 'RECEIVED' | 'SENT';
  documentType: 'INVOICE' | 'CREDIT_NOTE' | 'DEBIT_NOTE';
  typeCode: string | null;
  cufe: string;
  prefix: string | null;
  number: string;
  issueDate: string;
  currency: string;
  issuerName: string;
  issuerNit: string;
  buyerName: string;
  buyerNit: string;
  subtotal: string;
  iva: string;
  inc: string;
  total: string;
  paymentMeans: string | null;
  sourceFileName: string | null;
  lines?: ElectronicInvoiceLine[];
  createdAt: string;
}

export interface ImportResult {
  imported: number;
  duplicated: number;
  failed: { file: string; reason: string }[];
}

export interface InvoiceFilters {
  direction?: 'RECEIVED' | 'SENT';
  documentType?: string;
  from?: string;
  to?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export interface InvoiceSummary {
  count: number;
  subtotal: string;
  iva: string;
  total: string;
}

export const electronicInvoicesService = {
  async getAll(filters: InvoiceFilters = {}) {
    const { data } = await api.get('/electronic-invoices', { params: filters });
    return data as {
      data: ElectronicInvoice[];
      total: number;
      page: number;
      limit: number;
      pages: number;
    };
  },

  async getById(id: string): Promise<ElectronicInvoice> {
    const { data } = await api.get(`/electronic-invoices/${id}`);
    return data;
  },

  async getSummary(filters: InvoiceFilters = {}): Promise<InvoiceSummary> {
    const { data } = await api.get('/electronic-invoices/summary', { params: filters });
    return data;
  },

  async importXml(files: File[], direction: 'RECEIVED' | 'SENT'): Promise<ImportResult> {
    const form = new FormData();
    files.forEach((f) => form.append('files', f));
    form.append('direction', direction);
    const { data } = await api.post('/electronic-invoices/import', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },

  async syncPortal(payload: {
    link: string;
    direction: 'RECEIVED' | 'SENT';
    from?: string;
    to?: string;
  }): Promise<ImportResult> {
    const { data } = await api.post('/electronic-invoices/sync-portal', payload);
    return data;
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/electronic-invoices/${id}`);
  },
};
