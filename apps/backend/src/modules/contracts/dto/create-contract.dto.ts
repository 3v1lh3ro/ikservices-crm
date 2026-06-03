import { IsString, IsEnum, IsOptional, IsDateString, IsUUID, IsNumberString, IsBoolean, IsInt } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

const CONTRACT_TYPES = ['LABORAL_FIJO', 'LABORAL_INDEFINIDO', 'OBRA_LABOR', 'PRESTACION_SERVICIOS', 'MINISTERIO', 'CONTABLE'];
const CONTRACT_STATUS = ['EN_ELABORACION', 'EN_REVISION', 'APROBADO', 'FIRMADO_VIGENTE', 'POR_VENCER', 'VENCIDO_TERMINADO', 'RENOVADO'];

export class CreateContractDto {
  @ApiProperty({ enum: CONTRACT_TYPES })
  @IsEnum(CONTRACT_TYPES)
  contractType: string;

  @ApiProperty()
  @IsString()
  object: string;

  @ApiProperty({ example: 'Redes del Sur S.A.S.' })
  @IsString()
  contractingParty: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  clientId?: string;

  @ApiProperty({ example: 'Juan Pérez' })
  @IsString()
  contractorName: string;

  @ApiProperty({ example: '1085123456' })
  @IsString()
  contractorDocument: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  position?: string;

  @ApiPropertyOptional({ example: '2500000' })
  @IsOptional()
  @IsNumberString()
  value?: string;

  @ApiProperty({ example: '2026-01-15' })
  @IsDateString()
  startDate: string;

  @ApiProperty({ example: '2026-12-31' })
  @IsDateString()
  endDate: string;

  @ApiPropertyOptional({ enum: CONTRACT_STATUS })
  @IsOptional()
  @IsEnum(CONTRACT_STATUS)
  status?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  legalResponsibleId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  reviewDate?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  signedDocumentUrl?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  alertEnabled?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  alertDays?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  amendments?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  observations?: string;
}
