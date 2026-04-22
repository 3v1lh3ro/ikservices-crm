import { Controller, Get, Post, Put, Param, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { ProcessesService } from './processes.service';
import { CreateProcessDto } from './dto/create-process.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('Processes')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('processes')
export class ProcessesController {
  constructor(private readonly processesService: ProcessesService) {}

  @Post()
  @Roles('GERENTE', 'SUBGERENTE', 'COORDINADORA_MINTIC', 'AUXILIAR_MINTIC', 'EJECUTIVO_SENIOR', 'EJECUTIVO_JUNIOR')
  @ApiOperation({ summary: 'Crear proceso' })
  create(@Body() dto: CreateProcessDto) {
    return this.processesService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar procesos' })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  findAll(@Query('page') page?: number, @Query('limit') limit?: number) {
    return this.processesService.findAll(page || 1, limit || 20);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener proceso por ID' })
  findOne(@Param('id') id: string) {
    return this.processesService.findById(id);
  }

  @Get('client/:clientId')
  @ApiOperation({ summary: 'Procesos por cliente' })
  findByClient(@Param('clientId') clientId: string) {
    return this.processesService.findByClient(clientId);
  }

  @Put(':id')
  @Roles('GERENTE', 'SUBGERENTE', 'COORDINADORA_MINTIC', 'AUXILIAR_MINTIC', 'EJECUTIVO_SENIOR', 'EJECUTIVO_JUNIOR')
  @ApiOperation({ summary: 'Actualizar proceso' })
  update(@Param('id') id: string, @Body() data: Partial<CreateProcessDto>) {
    return this.processesService.update(id, data as any);
  }
}
