import { Controller, Get, Post, Put, Delete, Param, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { CandidatesService } from './candidates.service';
import { CreateCandidateDto } from './dto/create-candidate.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { MasterPasswordGuard } from '../../common/guards/master-password.guard';
import { RequirePermission } from '../../common/decorators/permission.decorator';
import { RequireMaster } from '../../common/decorators/require-master.decorator';

@ApiTags('Candidates')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard, MasterPasswordGuard)
@Controller('candidates')
export class CandidatesController {
  constructor(private readonly service: CandidatesService) {}

  @Post()
  @RequirePermission('candidatos', 'crear')
  @ApiOperation({ summary: 'Crear hoja de vida' })
  create(@Body() dto: CreateCandidateDto) {
    return this.service.create(dto);
  }

  @Get()
  @RequirePermission('candidatos', 'ver')
  @ApiOperation({ summary: 'Listar hojas de vida' })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  findAll(@Query('page') page?: number, @Query('limit') limit?: number) {
    return this.service.findAll(page || 1, limit || 50);
  }

  @Get(':id')
  @RequirePermission('candidatos', 'ver')
  @ApiOperation({ summary: 'Obtener hoja de vida' })
  findOne(@Param('id') id: string) {
    return this.service.findById(id);
  }

  @Put(':id')
  @RequirePermission('candidatos', 'editar')
  @ApiOperation({ summary: 'Actualizar hoja de vida' })
  update(@Param('id') id: string, @Body() data: Partial<CreateCandidateDto>) {
    return this.service.update(id, data as any);
  }

  @Delete(':id')
  @RequirePermission('candidatos', 'eliminar')
  @RequireMaster('delete_candidate')
  @ApiOperation({ summary: 'Eliminar hoja de vida (requiere contraseña maestra)' })
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
