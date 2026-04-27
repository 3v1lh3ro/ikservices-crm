import {
  IsString,
  IsInt,
  IsOptional,
  IsArray,
  ValidateNested,
  IsNumber,
  IsUUID,
  Min,
  Max,
  ArrayMinSize,
  IsNotEmpty,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CrcNodeDto {
  @ApiProperty({ example: 'NODO_PASTO_001' })
  @IsString()
  @IsNotEmpty()
  idNodo: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  nombre?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  municipio?: string | null;

  @ApiPropertyOptional({ example: 12000 })
  @IsOptional()
  @IsInt()
  capInsMb?: number | null;

  @ApiPropertyOptional({ example: 10000 })
  @IsOptional()
  @IsInt()
  capInsIx?: number | null;

  @ApiPropertyOptional({ example: 48 })
  @IsOptional()
  @IsInt()
  capInsHi?: number | null;

  @ApiProperty({ example: 1.2083 })
  @IsNumber()
  @Min(-90)
  @Max(90)
  lat: number;

  @ApiProperty({ example: -77.2811 })
  @IsNumber()
  @Min(-180)
  @Max(180)
  lon: number;
}

export class CrcLinkDto {
  @ApiProperty({ example: 'ENL_PASTO_IPIALES_001' })
  @IsString()
  @IsNotEmpty()
  idEnlace: string;

  @ApiProperty({ description: '1=Anillo, 2=Estrella, 3=Malla, 4=Bus, 5=PuntoPunto', example: 5 })
  @IsInt()
  @Min(1)
  @Max(5)
  topologia: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  idRedTop?: string | null;

  @ApiProperty({ description: '1=Propietario, 2=IRU, 3=CapArrendada, 4=Compartida, 5=Otro', example: 1 })
  @IsInt()
  @Min(1)
  @Max(5)
  titular: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  capInsMb?: number | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  capUtMb?: number | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  capInsHi?: number | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  capUPhi?: number | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  capArrHi?: number | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  hilosOff?: number | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  municipio?: string | null;

  @ApiProperty({
    description: 'Trayectoria como [[lon, lat], [lon, lat], ...] en WGS84',
    example: [[-77.28, 1.21], [-77.64, 0.83]],
  })
  @IsArray()
  @ArrayMinSize(2)
  coords: Array<[number, number]>;
}

export class CreateCrcReportDto {
  @ApiProperty({ example: 'uuid-del-cliente' })
  @IsUUID()
  clientId: string;

  @ApiProperty({ example: 2025 })
  @IsInt()
  @Min(2020)
  @Max(2100)
  year: number;

  @ApiProperty({ example: 4, description: 'Trimestre 1-4' })
  @IsInt()
  @Min(1)
  @Max(4)
  quarter: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  notes?: string | null;

  @ApiProperty({ type: [CrcNodeDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CrcNodeDto)
  nodes: CrcNodeDto[];

  @ApiProperty({ type: [CrcLinkDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CrcLinkDto)
  links: CrcLinkDto[];
}
