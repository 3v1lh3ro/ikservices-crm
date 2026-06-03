import { Controller, Get, Post, Put, Delete, Param, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { ThirdPartiesService } from './third-parties.service';
import { CreateThirdPartyDto } from './dto/create-third-party.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { MasterPasswordGuard } from '../../common/guards/master-password.guard';
import { RequirePermission } from '../../common/decorators/permission.decorator';
import { RequireMaster } from '../../common/decorators/require-master.decorator';

@ApiTags('Third Parties')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard, MasterPasswordGuard)
@Controller('third-parties')
export class ThirdPartiesController {
  constructor(private readonly service: ThirdPartiesService) {}

  @Post()
  @RequirePermission('terceros', 'crear')
  @ApiOperation({ summary: 'Crear tercero' })
  create(@Body() dto: CreateThirdPartyDto) {
    return this.service.create(dto);
  }

  @Get()
  @RequirePermission('terceros', 'ver')
  @ApiOperation({ summary: 'Listar terceros' })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  findAll(@Query('page') page?: number, @Query('limit') limit?: number) {
    return this.service.findAll(page || 1, limit || 50);
  }

  @Get(':id')
  @RequirePermission('terceros', 'ver')
  @ApiOperation({ summary: 'Obtener tercero' })
  findOne(@Param('id') id: string) {
    return this.service.findById(id);
  }

  @Put(':id')
  @RequirePermission('terceros', 'editar')
  @ApiOperation({ summary: 'Actualizar tercero' })
  update(@Param('id') id: string, @Body() data: Partial<CreateThirdPartyDto>) {
    return this.service.update(id, data as any);
  }

  @Delete(':id')
  @RequirePermission('terceros', 'eliminar')
  @RequireMaster('delete_third_party')
  @ApiOperation({ summary: 'Eliminar tercero (requiere contraseña maestra)' })
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
