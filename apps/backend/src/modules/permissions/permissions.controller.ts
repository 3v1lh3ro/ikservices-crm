import { Controller, Get, Put, Post, Param, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { RequirePermission } from '../../common/decorators/permission.decorator';
import { PermissionsService, RolePermissionsMap } from './permissions.service';

@ApiTags('Permissions')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard)
@Controller('permissions')
export class PermissionsController {
  constructor(private readonly permissionsService: PermissionsService) {}

  @Get()
  @ApiOperation({ summary: 'Obtener permisos de todos los roles' })
  findAll() {
    return this.permissionsService.findAll();
  }

  @Get(':role')
  @ApiOperation({ summary: 'Obtener permisos de un rol' })
  findOne(@Param('role') role: string) {
    return this.permissionsService.findByRole(role);
  }

  @Put(':role')
  @RequirePermission('permisos', 'editar')
  @ApiOperation({ summary: 'Actualizar permisos de un rol' })
  update(@Param('role') role: string, @Body('permissions') permissions: RolePermissionsMap) {
    return this.permissionsService.updateRole(role, permissions);
  }

  @Post(':role/reset')
  @RequirePermission('permisos', 'editar')
  @ApiOperation({ summary: 'Restablecer permisos del rol a valores por defecto' })
  reset(@Param('role') role: string) {
    return this.permissionsService.resetToDefaults(role);
  }
}
