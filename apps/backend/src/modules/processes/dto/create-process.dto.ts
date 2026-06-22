import { IsString, IsEnum, IsUUID, IsDateString, IsOptional, IsArray, ValidateNested, IsInt, Min, IsNumberString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';

const AREAS = ['MINTIC', 'ACCOUNTING', 'LEGAL', 'COMMERCIAL', 'TECHNICAL', 'MARKETING', 'OPERATIONS'];
const STATUSES = ['DIAGNOSTIC', 'PROPOSAL_SENT', 'APPROVED', 'REJECTED', 'IN_EXECUTION', 'COMPLETED', 'SUSPENDED'];

class CreateStageDto {
  @ApiProperty({ example: 'Recepcion de documentos' })
  @IsString()
  name: string;

  @ApiProperty({ example: 1 })
  @IsInt()
  @Min(1)
  order: number;
}

export class CreateProcessDto {
  @ApiProperty({ example: 'Registro TIC - Redes del Sur' })
  @IsString()
  name: string;

  @ApiProperty({ enum: AREAS })
  @IsEnum(AREAS)
  area: string;

  @ApiProperty({ example: 'TIC_REGISTRATION' })
  @IsString()
  processType: string;

  @ApiProperty()
  @IsUUID()
  clientId: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  assignedToId?: string;

  // Etiqueta cuando el responsable/elaborador/aprobador no es un usuario (ej. "IKS", "Área Contable")
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  assignedToLabel?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  approvedByLabel?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  elaboratedByLabel?: string;

  @ApiProperty()
  @IsDateString()
  startDate: string;

  @ApiProperty()
  @IsDateString()
  dueDate: string;

  @ApiPropertyOptional({ enum: ['LOW', 'MEDIUM', 'HIGH', 'URGENT'] })
  @IsOptional()
  @IsEnum(['LOW', 'MEDIUM', 'HIGH', 'URGENT'])
  priority?: string;

  @ApiPropertyOptional({ enum: STATUSES })
  @IsOptional()
  @IsEnum(STATUSES)
  status?: string;

  @ApiPropertyOptional({ example: '350000.00' })
  @IsOptional()
  @IsNumberString()
  negotiationValue?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  paymentReceiptFile?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  initialDiagnosis?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  approvedById?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  elaboratedById?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  observations?: string;

  @ApiPropertyOptional({ type: [CreateStageDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateStageDto)
  stages?: CreateStageDto[];
}
