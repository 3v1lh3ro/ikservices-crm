// === Tipos de cliente ===
export enum ClientType {
  ISP = 'ISP',                                   // Proveedor de Internet
  CLIENTE_ACTIVO = 'CLIENTE_ACTIVO',             // Con contrato vigente
  CLIENTE_EN_PROCESO = 'CLIENTE_EN_PROCESO',     // Inicio de proceso administrativo/técnico
  CLIENTE_POTENCIAL = 'CLIENTE_POTENCIAL',       // Prospecto calificado
  CLIENTE_INACTIVO = 'CLIENTE_INACTIVO',         // Sin actividad 6+ meses
  CLIENTE_MOROSO = 'CLIENTE_MOROSO',             // Obligaciones de pago vencidas
  CLIENTE_CORPORATIVO = 'CLIENTE_CORPORATIVO',   // Empresa / grupo empresarial
  CLIENTE_ALIADO = 'CLIENTE_ALIADO',             // Socio comercial estratégico
  CLIENTE_GUBERNAMENTAL = 'CLIENTE_GUBERNAMENTAL', // Entidad pública
  CLIENTE_INTERNACIONAL = 'CLIENTE_INTERNACIONAL', // Fuera de Colombia
  PROSPECTO_FRIO = 'PROSPECTO_FRIO',             // Contacto sin interés confirmado
  CLIENTE_SUSPENDIDO = 'CLIENTE_SUSPENDIDO',     // Contrato pausado
  CLIENTE_PERDIDO = 'CLIENTE_PERDIDO',           // Canceló / no renovó
  REFERIDO = 'REFERIDO',                         // Llegó por recomendación
}

export enum ClientClassification {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  DELINQUENT = 'DELINQUENT',
  PROSPECT_HOT = 'PROSPECT_HOT',
  PROSPECT_WARM = 'PROSPECT_WARM',
  PROSPECT_COLD = 'PROSPECT_COLD',
  VIP = 'VIP',
}

export enum TrafficLight {
  GREEN = 'GREEN',
  YELLOW = 'YELLOW',
  RED = 'RED',
  BLUE = 'BLUE',
}

// === Origen del cliente ===
export enum ClientOrigin {
  REFERIDO = 'REFERIDO',
  BASE_DATOS_DATIC = 'BASE_DATOS_DATIC',
  EVENTO = 'EVENTO',
  REDES_SOCIALES = 'REDES_SOCIALES',
  PAGINA_WEB = 'PAGINA_WEB',
  WHATSAPP = 'WHATSAPP',
  LLAMADA_FRIA = 'LLAMADA_FRIA',
  EMAIL_MARKETING = 'EMAIL_MARKETING',
  ALIANZAS = 'ALIANZAS',
  PUBLICIDAD_PAGA = 'PUBLICIDAD_PAGA',
  RECOMPRA = 'RECOMPRA',
  ONE_TO_ONE = 'ONE_TO_ONE',
  VISITA_PRESENCIAL = 'VISITA_PRESENCIAL',
  OTRO = 'OTRO',
}

// === Preferencia de comunicacion ===
export enum ContactPreference {
  WHATSAPP = 'WHATSAPP',
  CALL = 'CALL',
  EMAIL = 'EMAIL',
}

// === Tipo de documento de identidad ===
export enum DocumentIdType {
  CC = 'CC',
  CE = 'CE',
  NIT = 'NIT',
  PASSPORT = 'PASSPORT',
  OTHER = 'OTHER',
}

// === Tipo de empresa ===
export enum CompanyType {
  SAS = 'SAS',
  LTDA = 'LTDA',
  NATURAL_PERSON = 'NATURAL_PERSON',
  COOPERATIVE = 'COOPERATIVE',
  SA = 'SA',
  FOUNDATION = 'FOUNDATION',
  OTHER = 'OTHER',
}

// === Areas del CRM ===
export enum Area {
  MINTIC = 'MINTIC',
  ACCOUNTING = 'ACCOUNTING',
  LEGAL = 'LEGAL',
  SST = 'SST',
  COMMERCIAL = 'COMMERCIAL',
  TECHNICAL = 'TECHNICAL',
  MARKETING = 'MARKETING',
  OPERATIONS = 'OPERATIONS',
}

// === Grupo NIIF (Normas Internacionales de Información Financiera) ===
export enum NiifGroup {
  GRUPO_I = 'GRUPO_I',     // NIIF Plenas - grandes empresas
  GRUPO_II = 'GRUPO_II',   // NIIF para PYMES
  GRUPO_III = 'GRUPO_III', // Contabilidad simplificada
}

// === Régimen tributario ===
export enum TaxRegime {
  COMUN = 'COMUN',
  SIMPLIFICADO = 'SIMPLIFICADO',
  ESPECIAL = 'ESPECIAL',
  GRAN_CONTRIBUYENTE = 'GRAN_CONTRIBUYENTE',
  REGIMEN_SIMPLE = 'REGIMEN_SIMPLE',
  NO_RESPONSABLE_IVA = 'NO_RESPONSABLE_IVA',
}

// === Estados de proceso (según doc) ===
export enum ProcessStatus {
  DIAGNOSTIC = 'DIAGNOSTIC',       // Diagnóstico inicial
  PROPOSAL_SENT = 'PROPOSAL_SENT', // Propuesta enviada
  APPROVED = 'APPROVED',           // Aprobado
  REJECTED = 'REJECTED',           // Rechazado
  IN_EXECUTION = 'IN_EXECUTION',   // En ejecución
  COMPLETED = 'COMPLETED',         // Finalizado
  SUSPENDED = 'SUSPENDED',         // Suspendido
}

// === Prioridad ===
export enum Priority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  URGENT = 'URGENT',
}

// === Estados de actividad ===
export enum ActivityStatus {
  PENDING = 'PENDING',
  IN_PROGRESS = 'IN_PROGRESS',
  WAITING_CLIENT = 'WAITING_CLIENT',
  IN_REVIEW = 'IN_REVIEW',
  COMPLETED = 'COMPLETED',
  OVERDUE = 'OVERDUE',
}

// === Tipos de proceso MinTIC ===
export enum MinticProcessType {
  TIC_REGISTRATION = 'TIC_REGISTRATION',
  USER_CREATION_SER = 'USER_CREATION_SER',
  USER_CREATION_HECAA = 'USER_CREATION_HECAA',
  USER_CREATION_CRC = 'USER_CREATION_CRC',
  SER_QUARTERLY = 'SER_QUARTERLY',
  HECAA_QUARTERLY = 'HECAA_QUARTERLY',
  CRC_SEMIANNUAL = 'CRC_SEMIANNUAL',
  PERIOD_CORRECTION = 'PERIOD_CORRECTION',
  AUDIT = 'AUDIT',
  EXEMPTION = 'EXEMPTION',
  ADMINISTRATIVE_RESPONSE = 'ADMINISTRATIVE_RESPONSE',
  CUN_IMPLEMENTATION = 'CUN_IMPLEMENTATION',
  COVERAGE_MAP = 'COVERAGE_MAP',
  REGULATORY_WEBSITE = 'REGULATORY_WEBSITE',
  ISP_LICENSE_REQUEST = 'ISP_LICENSE_REQUEST',   // Solicitud habilitación ISP
  LICENSE_UPDATE = 'LICENSE_UPDATE',              // Actualización de licencia
  INDICATORS_REPORT = 'INDICATORS_REPORT',        // Reporte de indicadores
  MINISTRY_ANNUAL_CONTRACT = 'MINISTRY_ANNUAL_CONTRACT',     // Contrato año ministerio
  MINISTRY_MONTHLY_CONTRACT = 'MINISTRY_MONTHLY_CONTRACT',   // Contrato mensual ministerio
  MINISTRY_QUARTERLY_REPORT = 'MINISTRY_QUARTERLY_REPORT',   // Presentación trimestral ministerio
}

// === Tipos de proceso contable ===
export enum AccountingProcessType {
  ELECTRONIC_INVOICING = 'ELECTRONIC_INVOICING',
  ELECTRONIC_PAYROLL = 'ELECTRONIC_PAYROLL',
  WITHHOLDING_TAX = 'WITHHOLDING_TAX',
  ICA_DECLARATION = 'ICA_DECLARATION',
  VAT_DECLARATION = 'VAT_DECLARATION',
  INCOME_TAX = 'INCOME_TAX',
  EXOGENOUS_INFO = 'EXOGENOUS_INFO',
  FINANCIAL_STATEMENTS = 'FINANCIAL_STATEMENTS',
  RECONCILIATIONS = 'RECONCILIATIONS',
  ACCOUNTING_AUDIT = 'ACCOUNTING_AUDIT',
  COMPANY_CONSTITUTION = 'COMPANY_CONSTITUTION',         // Constitución de empresa
  COMPANY_LIQUIDATION_ACC = 'COMPANY_LIQUIDATION_ACC',   // Liquidación de empresa
  MONTHLY_ACCOUNTING = 'MONTHLY_ACCOUNTING',             // Outsourcing contable mensual
  PAYROLL_PREPARATION = 'PAYROLL_PREPARATION',           // Elaboración de nómina
  TAX_ADVISORY = 'TAX_ADVISORY',                         // Asesoría tributaria puntual
}

// === Tipos de proceso juridico ===
export enum LegalProcessType {
  CONTRACT_DRAFTING = 'CONTRACT_DRAFTING',
  STATUTE_REVIEW = 'STATUTE_REVIEW',
  MINUTES = 'MINUTES',
  REQUIREMENT_SUPPORT = 'REQUIREMENT_SUPPORT',
  PQRS = 'PQRS',
  COMPANY_LIQUIDATION = 'COMPANY_LIQUIDATION',
  TUTELA = 'TUTELA',
  RIGHT_OF_PETITION = 'RIGHT_OF_PETITION',              // Derecho de petición
  CORPORATE_CONSTITUTION = 'CORPORATE_CONSTITUTION',    // SAS / LTDA / SA
  LEASE_CONTRACT_REVIEW = 'LEASE_CONTRACT_REVIEW',      // Revisión contratos arrendamiento
  INTELLECTUAL_PROPERTY = 'INTELLECTUAL_PROPERTY',      // Propiedad intelectual y marcas
}

// === Tipos de proceso comercial ===
export enum CommercialProcessType {
  QUOTE = 'QUOTE',
  PROPOSAL = 'PROPOSAL',
  NEGOTIATION = 'NEGOTIATION',
  COMMERCIAL_CLOSE = 'COMMERCIAL_CLOSE',
  SERVICE_ACTIVATION = 'SERVICE_ACTIVATION',
  INTERNET_CAPACITY_SALE = 'INTERNET_CAPACITY_SALE',   // Venta de capacidad de internet
  ALLIANCES = 'ALLIANCES',                             // Alianzas
  LEAD_TRACKING = 'LEAD_TRACKING',                     // Seguimiento de lead
  CONTRACT_RENEWAL = 'CONTRACT_RENEWAL',               // Renovación de contrato
}

// === Tipos de proceso técnico ===
export enum TechnicalProcessType {
  SOFTWARE_IMPLEMENTATION = 'SOFTWARE_IMPLEMENTATION',
  REMOTE_SUPPORT = 'REMOTE_SUPPORT',
  SYSTEMS_AUDIT = 'SYSTEMS_AUDIT',
  DATA_MIGRATION = 'DATA_MIGRATION',
  INFRASTRUCTURE_CONFIG = 'INFRASTRUCTURE_CONFIG',
}

// === Roles ===
export enum UserRole {
  SUPER_ADMIN = 'SUPER_ADMIN',
  GERENTE = 'GERENTE',
  SUBGERENTE = 'SUBGERENTE',
  COORDINADORA_MINTIC = 'COORDINADORA_MINTIC',
  AUXILIAR_MINTIC = 'AUXILIAR_MINTIC',
  AUXILIAR_CONTABLE = 'AUXILIAR_CONTABLE',
  CONTADORA_JUNIOR = 'CONTADORA_JUNIOR',
  CONTADORA_SENIOR = 'CONTADORA_SENIOR',
  EJECUTIVO_SENIOR = 'EJECUTIVO_SENIOR',
  EJECUTIVO_JUNIOR = 'EJECUTIVO_JUNIOR',
  CLIENT = 'CLIENT',
}

// === Estados de documento ===
export enum DocumentStatus {
  REQUESTED = 'REQUESTED',
  UPLOADED = 'UPLOADED',
  PENDING = 'PENDING',
  EXPIRED = 'EXPIRED',
  APPROVED = 'APPROVED',
}
