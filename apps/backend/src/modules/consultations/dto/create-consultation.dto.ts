import { IsString, IsEnum, IsOptional, IsDateString, IsUUID } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

const SUBJECTS = ['LABORAL', 'CONTRACTUAL', 'CIVIL', 'ADMINISTRATIVA', 'COMERCIAL', 'OTRA'];
const STATUS = ['RECIBIDA', 'EN_TRAMITE', 'RESUELTA'];

export class CreateConsultationDto {
  @ApiProperty({ example: '2026-02-01' })
  @IsDateString()
  requestDate: string;

  @ApiProperty({ example: 'Área Comercial' })
  @IsString()
  requester: string;

  @ApiProperty({ enum: SUBJECTS })
  @IsEnum(SUBJECTS)
  subject: string;

  @ApiProperty()
  @IsString()
  description: string;

  @ApiProperty({ enum: ['VERBAL', 'ESCRITA'] })
  @IsEnum(['VERBAL', 'ESCRITA'])
  modality: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  assignedLawyerId?: string;

  @ApiPropertyOptional({ enum: STATUS })
  @IsOptional()
  @IsEnum(STATUS)
  status?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  responseDate?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  conceptUrl?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  observations?: string;
}
