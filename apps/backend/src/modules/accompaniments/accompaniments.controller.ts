import { Controller, Get, Post, Put, Delete, Param, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { AccompanimentsService } from './accompaniments.service';
import { CreateAccompanimentDto } from './dto/create-accompaniment.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { MasterPasswordGuard } from '../../common/guards/master-password.guard';
import { RequirePermission } from '../../common/decorators/permission.decorator';
import { RequireMaster } from '../../common/decorators/require-master.decorator';

@ApiTags('Accompaniments')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard, MasterPasswordGuard)
@Controller('accompaniments')
export class AccompanimentsController {
  constructor(private readonly service: AccompanimentsService) {}

  @Post()
  @RequirePermission('acompanamientos', 'crear')
  @ApiOperation({ summary: 'Crear acompañamiento' })
  create(@Body() dto: CreateAccompanimentDto) {
    return this.service.create(dto);
  }

  @Get()
  @RequirePermission('acompanamientos', 'ver')
  @ApiOperation({ summary: 'Listar acompañamientos' })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  findAll(@Query('page') page?: number, @Query('limit') limit?: number) {
    return this.service.findAll(page || 1, limit || 50);
  }

  @Get(':id')
  @RequirePermission('acompanamientos', 'ver')
  @ApiOperation({ summary: 'Obtener acompañamiento' })
  findOne(@Param('id') id: string) {
    return this.service.findById(id);
  }

  @Put(':id')
  @RequirePermission('acompanamientos', 'editar')
  @ApiOperation({ summary: 'Actualizar acompañamiento' })
  update(@Param('id') id: string, @Body() data: Partial<CreateAccompanimentDto>) {
    return this.service.update(id, data as any);
  }

  @Delete(':id')
  @RequirePermission('acompanamientos', 'eliminar')
  @RequireMaster('delete_accompaniment')
  @ApiOperation({ summary: 'Eliminar acompañamiento (requiere contraseña maestra)' })
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
