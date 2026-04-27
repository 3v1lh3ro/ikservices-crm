import { Controller, Get, Post, Put, Delete, Param, Body, UseGuards, Query } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { RolesService } from './roles.service';
import { AreasService } from './areas.service';
import { CreateRoleDto, UpdateRoleDto } from './dto/role.dto';
import { CreateAreaDto, UpdateAreaDto } from './dto/area.dto';

@ApiTags('Parameters')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('parameters')
export class ParametersController {
  constructor(
    private readonly rolesService: RolesService,
    private readonly areasService: AreasService,
  ) {}

  // ----- ROLES -----

  @Get('roles')
  @ApiOperation({ summary: 'Listar roles parametrizados' })
  listRoles(@Query('activeOnly') activeOnly?: string) {
    return this.rolesService.findAll(activeOnly !== 'true');
  }

  @Post('roles')
  @Roles('GERENTE')
  @ApiOperation({ summary: 'Crear rol parametrizado' })
  createRole(@Body() dto: CreateRoleDto) {
    return this.rolesService.create(dto);
  }

  @Put('roles/:id')
  @Roles('GERENTE')
  @ApiOperation({ summary: 'Actualizar rol parametrizado' })
  updateRole(@Param('id') id: string, @Body() dto: UpdateRoleDto) {
    return this.rolesService.update(id, dto);
  }

  @Delete('roles/:id')
  @Roles('GERENTE')
  @ApiOperation({ summary: 'Eliminar rol no-sistema' })
  removeRole(@Param('id') id: string) {
    return this.rolesService.remove(id);
  }

  // ----- ÁREAS -----

  @Get('areas')
  @ApiOperation({ summary: 'Listar áreas parametrizadas' })
  listAreas(@Query('activeOnly') activeOnly?: string) {
    return this.areasService.findAll(activeOnly !== 'true');
  }

  @Post('areas')
  @Roles('GERENTE')
  @ApiOperation({ summary: 'Crear área parametrizada' })
  createArea(@Body() dto: CreateAreaDto) {
    return this.areasService.create(dto);
  }

  @Put('areas/:id')
  @Roles('GERENTE')
  @ApiOperation({ summary: 'Actualizar área parametrizada' })
  updateArea(@Param('id') id: string, @Body() dto: UpdateAreaDto) {
    return this.areasService.update(id, dto);
  }

  @Delete('areas/:id')
  @Roles('GERENTE')
  @ApiOperation({ summary: 'Eliminar área no-sistema' })
  removeArea(@Param('id') id: string) {
    return this.areasService.remove(id);
  }
}
