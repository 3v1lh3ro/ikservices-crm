import { IsString, IsEmail, IsEnum, IsOptional, IsDateString, IsArray } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

const CLIENT_TYPES = [
  'ISP', 'CLIENTE_ACTIVO', 'CLIENTE_EN_PROCESO', 'CLIENTE_POTENCIAL',
  'CLIENTE_INACTIVO', 'CLIENTE_MOROSO', 'CLIENTE_CORPORATIVO', 'CLIENTE_ALIADO',
  'CLIENTE_GUBERNAMENTAL', 'CLIENTE_INTERNACIONAL', 'PROSPECTO_FRIO',
  'CLIENTE_SUSPENDIDO', 'CLIENTE_PERDIDO', 'REFERIDO',
];

const CLIENT_ORIGINS = [
  'REFERIDO', 'BASE_DATOS_DATIC', 'EVENTO', 'REDES_SOCIALES', 'PAGINA_WEB',
  'WHATSAPP', 'LLAMADA_FRIA', 'EMAIL_MARKETING', 'ALIANZAS', 'PUBLICIDAD_PAGA',
  'RECOMPRA', 'ONE_TO_ONE', 'VISITA_PRESENCIAL', 'OTRO',
];

export class CreateClientDto {
  @ApiProperty({ example: 'Redes del Sur S.A.S.' })
  @IsString()
  fullName: string;

  @ApiProperty({ enum: CLIENT_TYPES })
  @IsEnum(CLIENT_TYPES)
  clientType: string;

  @ApiProperty({ enum: ['CC', 'CE', 'NIT', 'PASSPORT', 'OTHER'] })
  @IsEnum(['CC', 'CE', 'NIT', 'PASSPORT', 'OTHER'])
  documentIdType: string;

  @ApiProperty({ example: '900123456-7' })
  @IsString()
  documentNumber: string;

  @ApiProperty({ example: 'Juan Pérez' })
  @IsString()
  legalRepresentative: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  economicActivity?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  constitutionDate?: string;

  @ApiProperty({ example: '3146605762' })
  @IsString()
  phone: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  alternatePhone?: string;

  @ApiProperty({ example: 'cliente@redesdelsur.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'Carrera 9 #M36' })
  @IsString()
  address: string;

  @ApiProperty({ example: 'Pasto' })
  @IsString()
  city: string;

  @ApiProperty({ example: 'Narino' })
  @IsString()
  department: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  postalCode?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  locationReference?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  gpsCoordinates?: string;

  @ApiProperty({ enum: CLIENT_ORIGINS })
  @IsEnum(CLIENT_ORIGINS)
  origin: string;

  @ApiProperty({ enum: ['WHATSAPP', 'CALL', 'EMAIL'] })
  @IsEnum(['WHATSAPP', 'CALL', 'EMAIL'])
  contactPreference: string;

  @ApiPropertyOptional({ enum: ['ACTIVE', 'INACTIVE', 'DELINQUENT', 'PROSPECT_HOT', 'PROSPECT_WARM', 'PROSPECT_COLD', 'VIP'] })
  @IsOptional()
  @IsEnum(['ACTIVE', 'INACTIVE', 'DELINQUENT', 'PROSPECT_HOT', 'PROSPECT_WARM', 'PROSPECT_COLD', 'VIP'])
  classification?: string;

  @ApiPropertyOptional({ enum: ['GREEN', 'YELLOW', 'RED', 'BLUE'] })
  @IsOptional()
  @IsEnum(['GREEN', 'YELLOW', 'RED', 'BLUE'])
  trafficLight?: string;

  @ApiPropertyOptional({ enum: ['ACTIVO', 'INACTIVO'] })
  @IsOptional()
  @IsEnum(['ACTIVO', 'INACTIVO'])
  status?: string;

  @ApiPropertyOptional({ example: '2026-01-15' })
  @IsOptional()
  @IsDateString()
  startDate?: string;

  @ApiPropertyOptional({ example: '2026-12-31' })
  @IsOptional()
  @IsDateString()
  endDate?: string;

  @ApiPropertyOptional({ example: 'María Gómez' })
  @IsOptional()
  @IsString()
  commercialName?: string;

  @ApiProperty({ example: 'Redes del Sur S.A.S.' })
  @IsString()
  companyName: string;

  @ApiProperty({ example: '900123456-7' })
  @IsString()
  nit: string;

  @ApiPropertyOptional({ enum: ['SAS', 'LTDA', 'NATURAL_PERSON', 'COOPERATIVE', 'SA', 'FOUNDATION', 'OTHER'] })
  @IsOptional()
  @IsEnum(['SAS', 'LTDA', 'NATURAL_PERSON', 'COOPERATIVE', 'SA', 'FOUNDATION', 'OTHER'])
  companyType?: string;

  @ApiProperty({ example: '6027123456' })
  @IsString()
  companyPhone: string;

  @ApiProperty({ example: 'info@empresa.com' })
  @IsEmail()
  corporateEmail: string;

  @ApiProperty({ example: 'Calle 18 #25-30' })
  @IsString()
  companyAddress: string;

  @ApiProperty({ example: 'Pasto' })
  @IsString()
  companyCity: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  companyDepartment?: string;

  @ApiProperty({ example: 'https://empresa.com' })
  @IsString()
  companyWebsite: string;

  // NIIF / DIAN / CIIU
  @ApiPropertyOptional({ enum: ['GRUPO_I', 'GRUPO_II', 'GRUPO_III'] })
  @IsOptional()
  @IsEnum(['GRUPO_I', 'GRUPO_II', 'GRUPO_III'])
  niifGroup?: string;

  @ApiPropertyOptional({ enum: ['COMUN', 'SIMPLIFICADO', 'ESPECIAL', 'GRAN_CONTRIBUYENTE', 'REGIMEN_SIMPLE', 'NO_RESPONSABLE_IVA'] })
  @IsOptional()
  @IsEnum(['COMUN', 'SIMPLIFICADO', 'ESPECIAL', 'GRAN_CONTRIBUYENTE', 'REGIMEN_SIMPLE', 'NO_RESPONSABLE_IVA'])
  taxRegime?: string;

  @ApiPropertyOptional({ type: [String], example: ['IVA', 'Retefuente'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  dianResponsibilities?: string[];

  @ApiPropertyOptional({ example: '6110' })
  @IsOptional()
  @IsString()
  ciiuCode?: string;

  @ApiPropertyOptional({ example: 'Actividades de telecomunicaciones alámbricas' })
  @IsOptional()
  @IsString()
  ciiuDescription?: string;
}
