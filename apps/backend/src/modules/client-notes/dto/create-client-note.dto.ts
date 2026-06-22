import { IsString, IsUUID, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateClientNoteDto {
  @ApiProperty()
  @IsUUID()
  clientId: string;

  @ApiProperty({ example: 'Llamada 12/06: cliente interesado, pidió cotización CRC.' })
  @IsString()
  @MinLength(1)
  text: string;
}
