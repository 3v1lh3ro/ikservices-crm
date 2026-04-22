import { Controller, Get, Post, Put, Param, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { ProcessesService } from './processes.service';
import { CreateProcessDto } from './dto/create-process.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { RequirePermission } from '../../common/decorators/permission.decorator';

@ApiTags('Processes')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard)
@Controller('processes')
export class ProcessesController {
  constructor(private readonly processesService: ProcessesService) {}

  @Post()
  @RequirePermission('procesos', 'crear')
  @ApiOperation({ summary: 'Crear proceso' })
  create(@Body() dto: CreateProcessDto) {
    return this.processesService.create(dto);
  }

  @Get()
  @RequirePermission('procesos', 'ver')
  @ApiOperation({ summary: 'Listar procesos' })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  findAll(@Query('page') page?: number, @Query('limit') limit?: number) {
    return this.processesService.findAll(page || 1, limit || 20);
  }

  @Get(':id')
  @RequirePermission('procesos', 'ver')
  @ApiOperation({ summary: 'Obtener proceso por ID' })
  findOne(@Param('id') id: string) {
    return this.processesService.findById(id);
  }

  @Get('client/:clientId')
  @RequirePermission('procesos', 'ver')
  @ApiOperation({ summary: 'Procesos por cliente' })
  findByClient(@Param('clientId') clientId: string) {
    return this.processesService.findByClient(clientId);
  }

  @Put(':id')
  @RequirePermission('procesos', 'editar')
  @ApiOperation({ summary: 'Actualizar proceso' })
  update(@Param('id') id: string, @Body() data: Partial<CreateProcessDto>) {
    return this.processesService.update(id, data as any);
  }
}
