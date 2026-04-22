import { Controller, Get, Post, Put, Delete, Patch, Param, Body, UseGuards, Req } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { Request } from 'express';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { MasterPasswordGuard } from '../../common/guards/master-password.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { RequirePermission } from '../../common/decorators/permission.decorator';
import { RequireMaster } from '../../common/decorators/require-master.decorator';

@ApiTags('Users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard, MasterPasswordGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @Roles('GERENTE', 'SUBGERENTE')
  @RequirePermission('usuarios', 'crear')
  @ApiOperation({ summary: 'Crear usuario' })
  async create(@Body() dto: CreateUserDto) {
    const user = await this.usersService.create(dto);
    const { password, ...result } = user;
    return result;
  }

  @Get()
  @Roles('GERENTE', 'SUBGERENTE')
  @RequirePermission('usuarios', 'ver')
  @ApiOperation({ summary: 'Listar usuarios' })
  async findAll() {
    const users = await this.usersService.findAll();
    return users.map(({ password, ...user }) => user);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener usuario por ID' })
  async findOne(@Param('id') id: string) {
    const { password, ...user } = await this.usersService.findById(id);
    return user;
  }

  @Put(':id')
  @Roles('GERENTE', 'SUBGERENTE')
  @RequirePermission('usuarios', 'editar')
  @RequireMaster('update_user_role')
  @ApiOperation({ summary: 'Actualizar usuario (cambio de rol requiere maestra)' })
  async update(@Param('id') id: string, @Body() dto: UpdateUserDto) {
    const user = await this.usersService.update(id, dto);
    const { password, ...result } = user;
    return result;
  }

  @Patch(':id/toggle-active')
  @Roles('GERENTE', 'SUBGERENTE')
  @RequirePermission('usuarios', 'editar')
  @ApiOperation({ summary: 'Activar / desactivar usuario' })
  async toggleActive(@Param('id') id: string, @Req() req: Request & { user: any }) {
    const user = await this.usersService.toggleActive(id, req.user.id);
    const { password, ...result } = user;
    return result;
  }

  @Put(':id/password')
  @Roles('GERENTE', 'SUBGERENTE')
  @RequirePermission('usuarios', 'editar')
  @ApiOperation({ summary: 'Cambiar contrasena de usuario' })
  async changePassword(
    @Param('id') id: string,
    @Body('password') password: string,
  ) {
    await this.usersService.changePassword(id, password);
    return { message: 'Contrasena actualizada' };
  }

  @Delete(':id')
  @Roles('GERENTE', 'SUBGERENTE')
  @RequirePermission('usuarios', 'eliminar')
  @RequireMaster('delete_user')
  @ApiOperation({ summary: 'Eliminar usuario (requiere contraseña maestra)' })
  async remove(@Param('id') id: string, @Req() req: Request & { user: any }) {
    await this.usersService.remove(id, req.user.id);
    return { message: 'Usuario eliminado' };
  }
}
