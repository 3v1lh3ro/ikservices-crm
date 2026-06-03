import { Controller, Get, Post, Put, Delete, Param, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { ConsultationsService } from './consultations.service';
import { CreateConsultationDto } from './dto/create-consultation.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { MasterPasswordGuard } from '../../common/guards/master-password.guard';
import { RequirePermission } from '../../common/decorators/permission.decorator';
import { RequireMaster } from '../../common/decorators/require-master.decorator';

@ApiTags('Consultations')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard, MasterPasswordGuard)
@Controller('consultations')
export class ConsultationsController {
  constructor(private readonly service: ConsultationsService) {}

  @Post()
  @RequirePermission('asesorias', 'crear')
  @ApiOperation({ summary: 'Crear asesoría' })
  create(@Body() dto: CreateConsultationDto) {
    return this.service.create(dto);
  }

  @Get()
  @RequirePermission('asesorias', 'ver')
  @ApiOperation({ summary: 'Listar asesorías' })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  findAll(@Query('page') page?: number, @Query('limit') limit?: number) {
    return this.service.findAll(page || 1, limit || 50);
  }

  @Get(':id')
  @RequirePermission('asesorias', 'ver')
  @ApiOperation({ summary: 'Obtener asesoría' })
  findOne(@Param('id') id: string) {
    return this.service.findById(id);
  }

  @Put(':id')
  @RequirePermission('asesorias', 'editar')
  @ApiOperation({ summary: 'Actualizar asesoría' })
  update(@Param('id') id: string, @Body() data: Partial<CreateConsultationDto>) {
    return this.service.update(id, data as any);
  }

  @Delete(':id')
  @RequirePermission('asesorias', 'eliminar')
  @RequireMaster('delete_consultation')
  @ApiOperation({ summary: 'Eliminar asesoría (requiere contraseña maestra)' })
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
