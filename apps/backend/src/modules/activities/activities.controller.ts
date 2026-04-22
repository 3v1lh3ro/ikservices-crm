import { Controller, Get, Post, Put, Param, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { ActivitiesService } from './activities.service';
import { CreateActivityDto } from './dto/create-activity.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { RequirePermission } from '../../common/decorators/permission.decorator';

@ApiTags('Activities')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard)
@Controller('activities')
export class ActivitiesController {
  constructor(private readonly activitiesService: ActivitiesService) {}

  @Post()
  @RequirePermission('actividades', 'crear')
  @ApiOperation({ summary: 'Crear actividad' })
  create(@Body() dto: CreateActivityDto) {
    return this.activitiesService.create(dto);
  }

  @Get()
  @RequirePermission('actividades', 'ver')
  @ApiOperation({ summary: 'Listar actividades' })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  findAll(@Query('page') page?: number, @Query('limit') limit?: number) {
    return this.activitiesService.findAll(page || 1, limit || 20);
  }

  @Get(':id')
  @RequirePermission('actividades', 'ver')
  @ApiOperation({ summary: 'Obtener actividad por ID' })
  findOne(@Param('id') id: string) {
    return this.activitiesService.findById(id);
  }

  @Put(':id')
  @RequirePermission('actividades', 'editar')
  @ApiOperation({ summary: 'Actualizar actividad' })
  update(@Param('id') id: string, @Body() data: Partial<CreateActivityDto>) {
    return this.activitiesService.update(id, data as any);
  }

  @Post(':id/comments')
  @RequirePermission('actividades', 'editar')
  @ApiOperation({ summary: 'Agregar comentario a actividad' })
  addComment(
    @Param('id') id: string,
    @Body() body: { authorId: string; content: string },
  ) {
    return this.activitiesService.addComment(id, body.authorId, body.content);
  }
}
