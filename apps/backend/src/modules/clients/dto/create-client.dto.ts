import { IsString, IsEmail, IsEnum, IsOptional, IsDateString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateClientDto {
  @ApiProperty({ example: 'Redes del Sur S.A.S.' })
  @IsString()
  fullName: string;

  @ApiProperty({ enum: ['ISP_ACTIVE', 'ISP_IN_CREATION', 'CORPORATE', 'PROSPECT'] })
  @IsEnum(['ISP_ACTIVE', 'ISP_IN_CREATION', 'CORPORATE', 'PROSPECT'])
  clientType: string;

  @ApiProperty({ enum: ['CC', 'CE', 'NIT', 'PASSPORT', 'OTHER'] })
  @IsEnum(['CC', 'CE', 'NIT', 'PASSPORT', 'OTHER'])
  documentIdType: string;

  @ApiProperty({ example: '900123456-7' })
  @IsString()
  documentNumber: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  legalRepresentative?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  economicActivity?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  constitutionDate?: string;

  @ApiProperty({ example: '3146605762' })
  @IsString()
  phone: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  alternatePhone?: string;

  @ApiProperty({ example: 'cliente@redesdelsur.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'Carrera 9 #M36' })
  @IsString()
  address: string;

  @ApiProperty({ example: 'Pasto' })
  @IsString()
  city: string;

  @ApiProperty({ example: 'Narino' })
  @IsString()
  department: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  postalCode?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  locationReference?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  gpsCoordinates?: string;

  @ApiProperty({ enum: ['SOCIAL_MEDIA', 'WEBSITE', 'REFERRAL', 'COMMERCIAL_CALL', 'EVENT', 'ADVERTISING', 'OTHER'] })
  @IsEnum(['SOCIAL_MEDIA', 'WEBSITE', 'REFERRAL', 'COMMERCIAL_CALL', 'EVENT', 'ADVERTISING', 'OTHER'])
  origin: string;

  @ApiProperty({ enum: ['WHATSAPP', 'CALL', 'EMAIL'] })
  @IsEnum(['WHATSAPP', 'CALL', 'EMAIL'])
  contactPreference: string;

  @ApiPropertyOptional({ enum: ['ACTIVE', 'INACTIVE', 'DELINQUENT', 'PROSPECT_HOT', 'PROSPECT_WARM', 'PROSPECT_COLD', 'VIP'] })
  @IsOptional()
  @IsEnum(['ACTIVE', 'INACTIVE', 'DELINQUENT', 'PROSPECT_HOT', 'PROSPECT_WARM', 'PROSPECT_COLD', 'VIP'])
  classification?: string;

  @ApiPropertyOptional({ enum: ['GREEN', 'YELLOW', 'RED', 'BLUE'] })
  @IsOptional()
  @IsEnum(['GREEN', 'YELLOW', 'RED', 'BLUE'])
  trafficLight?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  companyName?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  nit?: string;

  @ApiPropertyOptional({ enum: ['SAS', 'LTDA', 'NATURAL_PERSON', 'COOPERATIVE', 'SA', 'FOUNDATION', 'OTHER'] })
  @IsOptional()
  @IsEnum(['SAS', 'LTDA', 'NATURAL_PERSON', 'COOPERATIVE', 'SA', 'FOUNDATION', 'OTHER'])
  companyType?: string;

  @ApiProperty({ example: '6027123456' })
  @IsString()
  companyPhone: string;

  @ApiProperty({ example: 'info@empresa.com' })
  @IsEmail()
  corporateEmail: string;

  @ApiProperty({ example: 'Calle 18 #25-30' })
  @IsString()
  companyAddress: string;

  @ApiProperty({ example: 'Pasto' })
  @IsString()
  companyCity: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  companyDepartment?: string;

  @ApiProperty({ example: 'https://empresa.com' })
  @IsString()
  companyWebsite: string;
}
