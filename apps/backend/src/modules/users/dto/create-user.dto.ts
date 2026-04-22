import { IsEmail, IsString, MinLength, IsEnum, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateUserDto {
  @ApiProperty({ example: 'Juan' })
  @IsString()
  firstName: string;

  @ApiProperty({ example: 'Perez' })
  @IsString()
  lastName: string;

  @ApiProperty({ example: 'juan@ikservices.com.co' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'password123' })
  @IsString()
  @MinLength(6)
  password: string;

  @ApiProperty({ enum: ['SUPER_ADMIN', 'GERENTE', 'SUBGERENTE', 'COORDINADORA_MINTIC', 'AUXILIAR_MINTIC', 'AUXILIAR_CONTABLE', 'CONTADORA_JUNIOR', 'CONTADORA_SENIOR', 'EJECUTIVO_SENIOR', 'EJECUTIVO_JUNIOR', 'CLIENT'] })
  @IsEnum(['SUPER_ADMIN', 'GERENTE', 'SUBGERENTE', 'COORDINADORA_MINTIC', 'AUXILIAR_MINTIC', 'AUXILIAR_CONTABLE', 'CONTADORA_JUNIOR', 'CONTADORA_SENIOR', 'EJECUTIVO_SENIOR', 'EJECUTIVO_JUNIOR', 'CLIENT'])
  role: string;

  @ApiPropertyOptional({ enum: ['MINTIC', 'ACCOUNTING', 'LEGAL', 'COMMERCIAL', 'TECHNICAL', 'MARKETING', 'OPERATIONS'] })
  @IsOptional()
  @IsEnum(['MINTIC', 'ACCOUNTING', 'LEGAL', 'COMMERCIAL', 'TECHNICAL', 'MARKETING', 'OPERATIONS'])
  area?: string;
}
