import { IsString, IsOptional, IsBoolean, IsInt, Matches, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateAreaDto {
  @ApiProperty({ example: 'LEGAL' })
  @IsString()
  @Matches(/^[A-Z][A-Z0-9_]*$/, {
    message: 'El código debe ser MAYÚSCULAS, números y guiones bajos',
  })
  @MaxLength(40)
  code: string;

  @ApiProperty({ example: 'Jurídico' })
  @IsString()
  @MaxLength(80)
  label: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  sortOrder?: number;
}

export class UpdateAreaDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(80)
  label?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  sortOrder?: number;
}
