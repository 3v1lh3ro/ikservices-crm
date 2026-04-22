import { IsEmail, IsString, MinLength, IsEnum, IsOptional, IsBoolean } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateUserDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  firstName?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  lastName?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(6)
  password?: string;

  @ApiPropertyOptional({ enum: ['SUPER_ADMIN', 'GERENTE', 'SUBGERENTE', 'COORDINADORA_MINTIC', 'AUXILIAR_MINTIC', 'AUXILIAR_CONTABLE', 'CONTADORA_JUNIOR', 'CONTADORA_SENIOR', 'EJECUTIVO_SENIOR', 'EJECUTIVO_JUNIOR', 'CLIENT'] })
  @IsOptional()
  @IsEnum(['SUPER_ADMIN', 'GERENTE', 'SUBGERENTE', 'COORDINADORA_MINTIC', 'AUXILIAR_MINTIC', 'AUXILIAR_CONTABLE', 'CONTADORA_JUNIOR', 'CONTADORA_SENIOR', 'EJECUTIVO_SENIOR', 'EJECUTIVO_JUNIOR', 'CLIENT'])
  role?: string;

  @ApiPropertyOptional({ enum: ['MINTIC', 'ACCOUNTING', 'LEGAL', 'COMMERCIAL', 'TECHNICAL', 'MARKETING', 'OPERATIONS'] })
  @IsOptional()
  @IsEnum(['MINTIC', 'ACCOUNTING', 'LEGAL', 'COMMERCIAL', 'TECHNICAL', 'MARKETING', 'OPERATIONS'])
  area?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
