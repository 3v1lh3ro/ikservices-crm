import {
  ClientType,
  ClientClassification,
  TrafficLight,
  ClientOrigin,
  ContactPreference,
  DocumentIdType,
  CompanyType,
  Area,
  ProcessStatus,
  Priority,
  ActivityStatus,
  UserRole,
  DocumentStatus,
  NiifGroup,
  TaxRegime,
} from './enums';

// === Base ===
export interface BaseEntity {
  id: string;
  createdAt: string;
  updatedAt: string;
}

// === Modulo 1: Clientes y Prospectos ===
export interface Client extends BaseEntity {
  fullName: string;
  clientType: ClientType;
  documentIdType: DocumentIdType;
  documentNumber: string;
  legalRepresentative: string;
  economicActivity?: string;
  constitutionDate?: string;

  // Contacto
  phone: string;
  alternatePhone?: string;
  email: string;
  address: string;
  city: string;
  department: string;
  postalCode?: string;
  locationReference?: string;
  gpsCoordinates?: string;

  // Origen y preferencias
  origin: ClientOrigin;
  contactPreference: ContactPreference;

  // Clasificacion comercial
  classification: ClientClassification;
  trafficLight: TrafficLight;

  // Datos empresariales
  companyName: string;
  nit: string;
  companyType?: CompanyType;
  companyPhone: string;
  corporateEmail: string;
  companyAddress: string;
  companyCity: string;
  companyDepartment?: string;
  companyWebsite: string;

  // NIIF / DIAN / CIIU
  niifGroup?: NiifGroup;
  taxRegime?: TaxRegime;
  dianResponsibilities?: string[];
  ciiuCode?: string;
  ciiuDescription?: string;
}

// === Modulo 2 y 3: Procesos ===
export interface Process extends BaseEntity {
  name: string;
  area: Area;
  processType: string;
  clientId: string;
  assignedToId: string;
  startDate: string;
  dueDate: string;
  priority: Priority;
  status: ProcessStatus;
  stages: ProcessStage[];
  // Campos de negocio
  negotiationValue?: string;
  paymentReceiptFile?: string;
  initialDiagnosis?: string;
  approvedById?: string;
  elaboratedById?: string;
  observations?: string;
}

export interface ProcessStage {
  id: string;
  name: string;
  order: number;
  status: ProcessStatus;
  advanceDate?: string;
  observations?: string;
}

// === Modulo 4: Documentacion ===
export interface Document extends BaseEntity {
  name: string;
  fileName: string;
  filePath: string;
  area: Area;
  folder: string;
  clientId: string;
  processId?: string;
  version: number;
  status: DocumentStatus;
  expirationDate?: string;
  uploadedById: string;
  mimeType: string;
  fileSize: number;
}

// === Modulo 5: Actividades ===
export interface Activity extends BaseEntity {
  name: string;
  area: Area;
  assignedToId: string;
  clientId?: string;
  processId?: string;
  status: ActivityStatus;
  startDate: string;
  dueDate: string;
  progressPercent: number;
  comments: ActivityComment[];
  isAutomatic: boolean;
}

export interface ActivityComment {
  id: string;
  content: string;
  authorId: string;
  createdAt: string;
}

// === Modulo 6: Usuarios y Roles ===
export interface User extends BaseEntity {
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
  area?: Area;
  isActive: boolean;
  avatar?: string;
}

// === Modulo 7: Notificaciones ===
export interface Notification extends BaseEntity {
  userId: string;
  title: string;
  message: string;
  type: NotificationType;
  isRead: boolean;
  relatedEntityId?: string;
  relatedEntityType?: 'process' | 'activity' | 'document' | 'client';
}

export type NotificationType =
  | 'PROCESS_ACTIVATED'
  | 'DOCUMENT_REQUESTED'
  | 'DOCUMENT_UPLOADED'
  | 'MINTIC_DEADLINE'
  | 'DIAN_DEADLINE'
  | 'STAGE_UPDATED'
  | 'ACTIVITY_OVERDUE'
  | 'PROCESS_COMPLETED';

// === Modulo 8: KPIs ===
export interface ClientKPI {
  clientId: string;
  minticCompliance: number;
  dianCompliance: number;
  expiredDocuments: number;
  activeProcesses: number;
  completedProcesses: number;
  profitability: number;
}

export interface EmployeeKPI {
  userId: string;
  completedActivities: number;
  delayedActivities: number;
  averageResponseTime: number;
  performanceByArea: Record<Area, number>;
}

// === API Response types ===
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: string[];
}

// === Auth ===
export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  user: User;
}
