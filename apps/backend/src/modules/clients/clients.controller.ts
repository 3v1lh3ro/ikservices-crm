import { Controller, Get, Post, Put, Delete, Param, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { ClientsService } from './clients.service';
import { CreateClientDto } from './dto/create-client.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { MasterPasswordGuard } from '../../common/guards/master-password.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { RequireMaster } from '../../common/decorators/require-master.decorator';

@ApiTags('Clients')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard, MasterPasswordGuard)
@Controller('clients')
export class ClientsController {
  constructor(private readonly clientsService: ClientsService) {}

  @Post()
  @Roles('GERENTE', 'SUBGERENTE', 'COORDINADORA_MINTIC', 'AUXILIAR_MINTIC', 'AUXILIAR_CONTABLE', 'CONTADORA_JUNIOR', 'CONTADORA_SENIOR', 'EJECUTIVO_SENIOR', 'EJECUTIVO_JUNIOR')
  @ApiOperation({ summary: 'Crear cliente' })
  create(@Body() dto: CreateClientDto) {
    return this.clientsService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar clientes' })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  findAll(@Query('page') page?: number, @Query('limit') limit?: number) {
    return this.clientsService.findAll(page || 1, limit || 20);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener cliente por ID' })
  findOne(@Param('id') id: string) {
    return this.clientsService.findById(id);
  }

  @Put(':id')
  @Roles('GERENTE', 'SUBGERENTE', 'COORDINADORA_MINTIC', 'AUXILIAR_MINTIC', 'AUXILIAR_CONTABLE', 'CONTADORA_JUNIOR', 'CONTADORA_SENIOR', 'EJECUTIVO_SENIOR', 'EJECUTIVO_JUNIOR')
  @ApiOperation({ summary: 'Actualizar cliente' })
  update(@Param('id') id: string, @Body() data: Partial<CreateClientDto>) {
    return this.clientsService.update(id, data as any);
  }

  @Delete(':id')
  @Roles('GERENTE', 'SUBGERENTE')
  @RequireMaster('delete_client')
  @ApiOperation({ summary: 'Eliminar cliente (requiere contraseña maestra)' })
  remove(@Param('id') id: string) {
    return this.clientsService.remove(id);
  }
}
