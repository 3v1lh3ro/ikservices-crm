import { IsString, IsEnum, IsOptional, IsDateString, IsUUID } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

const TYPES = ['AUDIENCIA', 'REUNION', 'DILIGENCIA', 'NEGOCIACION', 'PROCESO_JUDICIAL'];
const STATUS = ['PROGRAMADO', 'REALIZADO', 'CANCELADO'];

export class CreateAccompanimentDto {
  @ApiProperty({ enum: TYPES })
  @IsEnum(TYPES)
  type: string;

  @ApiProperty({ example: '2026-03-10T09:00:00' })
  @IsDateString()
  datetime: string;

  @ApiProperty({ enum: ['PRESENCIAL', 'VIRTUAL'] })
  @IsEnum(['PRESENCIAL', 'VIRTUAL'])
  modality: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  place?: string;

  @ApiProperty({ example: 'Cliente Redes del Sur' })
  @IsString()
  accompaniedParty: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  relatedCase?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsUUID()
  responsibleLawyerId?: string;

  @ApiPropertyOptional({ enum: STATUS })
  @IsOptional()
  @IsEnum(STATUS)
  status?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  resultUrl?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  nextSteps?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  observations?: string;
}
