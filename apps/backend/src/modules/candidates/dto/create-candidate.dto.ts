import { IsString, IsEnum, IsOptional, IsDateString, IsUUID, IsEmail, IsArray } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

const STATUS = ['PENDIENTE', 'EN_REVISION', 'APROBADA', 'RECHAZADA', 'INCOMPLETA'];

export class CreateCandidateDto {
  @ApiProperty()
  @IsString()
  fullName: string;

  @ApiProperty({ enum: ['CC', 'CE', 'PASSPORT', 'OTHER'] })
  @IsEnum(['CC', 'CE', 'PASSPORT', 'OTHER'])
  documentType: string;

  @ApiProperty()
  @IsString()
  documentNumber: string;

  @ApiProperty()
  @IsString()
  appliedPosition: string;

  @ApiProperty()
  @IsString()
  phone: string;

  @ApiProperty()
  @IsEmail()
  email: string;

  @ApiProperty({ example: '2026-02-15' })
  @IsDateString()
  receptionDate: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  reviewerId?: string;

  @ApiPropertyOptional({ enum: STATUS })
  @IsOptional()
  @IsEnum(STATUS)
  status?: string;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  documentsChecklist?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  observations?: string;
}
