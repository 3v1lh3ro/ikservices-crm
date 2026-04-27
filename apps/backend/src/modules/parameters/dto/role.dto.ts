import { IsString, IsOptional, IsBoolean, IsInt, Matches, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateRoleDto {
  @ApiProperty({ example: 'JURIDICO' })
  @IsString()
  @Matches(/^[A-Z][A-Z0-9_]*$/, {
    message: 'El código debe ser MAYÚSCULAS, números y guiones bajos (ej: AUXILIAR_JURIDICO)',
  })
  @MaxLength(40)
  code: string;

  @ApiProperty({ example: 'Jurídico' })
  @IsString()
  @MaxLength(80)
  label: string;

  @ApiPropertyOptional({ example: 'LEGAL' })
  @IsOptional()
  @IsString()
  area?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  sortOrder?: number;
}

export class UpdateRoleDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(80)
  label?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  area?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  sortOrder?: number;
}
