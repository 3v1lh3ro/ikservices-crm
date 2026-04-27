import api from './api';

export interface CrcNodeInput {
  idNodo: string;
  nombre?: string | null;
  municipio?: string | null;
  capInsMb?: number | null;
  capInsIx?: number | null;
  capInsHi?: number | null;
  lat: number;
  lon: number;
}

export interface CrcLinkInput {
  idEnlace: string;
  topologia: number;
  idRedTop?: string | null;
  titular: number;
  capInsMb?: number | null;
  capUtMb?: number | null;
  capInsHi?: number | null;
  capUPhi?: number | null;
  capArrHi?: number | null;
  hilosOff?: number | null;
  municipio?: string | null;
  coords: Array<[number, number]>;
}

export interface CreateCrcReportPayload {
  clientId: string;
  year: number;
  quarter: number;
  notes?: string | null;
  nodes: CrcNodeInput[];
  links: CrcLinkInput[];
}

export interface CrcReport {
  id: string;
  clientId: string;
  client?: { id: string; fullName: string; companyName: string; nit: string };
  year: number;
  quarter: number;
  nit: string;
  notes: string | null;
  nodes?: Array<CrcNodeInput & { id: string }>;
  links?: Array<CrcLinkInput & { id: string }>;
  nodesCount?: number;
  linksCount?: number;
  createdAt: string;
  updatedAt: string;
}

export const crcReportsService = {
  async getAll(page = 1, limit = 20, clientId?: string) {
    const { data } = await api.get('/crc-reports', {
      params: { page, limit, ...(clientId ? { clientId } : {}) },
    });
    return data as { data: CrcReport[]; total: number };
  },

  async getById(id: string) {
    const { data } = await api.get(`/crc-reports/${id}`);
    return data as CrcReport;
  },

  async create(payload: CreateCrcReportPayload) {
    const { data } = await api.post('/crc-reports', payload);
    return data as CrcReport;
  },

  async update(id: string, payload: CreateCrcReportPayload) {
    const { data } = await api.put(`/crc-reports/${id}`, payload);
    return data as CrcReport;
  },

  async delete(id: string, masterToken: string) {
    await api.delete(`/crc-reports/${id}`, {
      headers: { 'X-Master-Token': masterToken },
    });
  },
};
