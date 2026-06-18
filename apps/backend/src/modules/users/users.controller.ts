import {
  Controller, Get, Post, Put, Delete, Patch, Param, Body, UseGuards, Req,
  UploadedFile, UseInterceptors, BadRequestException, ForbiddenException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiConsumes } from '@nestjs/swagger';
import { Request } from 'express';
import { UsersService } from './users.service';
import { AvatarStorageService } from './avatar-storage.service';
import { MasterPasswordService } from '../settings/master-password.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { MasterPasswordGuard } from '../../common/guards/master-password.guard';
import { RequirePermission } from '../../common/decorators/permission.decorator';
import { RequireMaster } from '../../common/decorators/require-master.decorator';

const AVATAR_MAX_BYTES = 3 * 1024 * 1024; // 3MB

@ApiTags('Users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard, MasterPasswordGuard)
@Controller('users')
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly avatarStorage: AvatarStorageService,
    private readonly masterPassword: MasterPasswordService,
  ) {}

  @Post()
  @RequirePermission('usuarios', 'crear')
  @ApiOperation({ summary: 'Crear usuario' })
  async create(@Body() dto: CreateUserDto) {
    const user = await this.usersService.create(dto);
    const { password, ...result } = user;
    return result;
  }

  @Get()
  @RequirePermission('usuarios', 'ver')
  @ApiOperation({ summary: 'Listar usuarios' })
  async findAll() {
    const users = await this.usersService.findAll();
    return users.map(({ password, ...user }) => user);
  }

  @Get('assignable')
  @ApiOperation({ summary: 'Listar usuarios asignables (selects de procesos/actividades)' })
  async findAssignable() {
    const users = await this.usersService.findAll();
    return users
      .filter((u) => u.isActive)
      .map((u) => ({ id: u.id, firstName: u.firstName, lastName: u.lastName }));
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener usuario por ID' })
  async findOne(@Param('id') id: string) {
    const { password, ...user } = await this.usersService.findById(id);
    return user;
  }

  @Put(':id')
  @RequirePermission('usuarios', 'editar')
  @ApiOperation({ summary: 'Actualizar usuario (cambio de rol requiere maestra)' })
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateUserDto,
    @Req() req: Request & { user: any },
  ) {
    // La contraseña maestra solo se exige cuando realmente cambia el rol.
    // Editar nombre, email o área no la requiere (SUPER_ADMIN siempre bypasea).
    const current = await this.usersService.findById(id);
    const roleChanged = dto.role !== undefined && dto.role !== current.role;
    if (roleChanged && req.user?.role !== 'SUPER_ADMIN') {
      const token = req.headers['x-master-token'];
      if (!token || typeof token !== 'string') {
        throw new ForbiddenException({
          code: 'MASTER_REQUIRED',
          message: 'Contraseña maestra requerida',
        });
      }
      const ok = this.masterPassword.verifyToken(token, 'update_user_role', req.user.id);
      if (!ok) {
        throw new ForbiddenException({
          code: 'MASTER_INVALID',
          message: 'Token de contraseña maestra inválido o expirado',
        });
      }
    }
    const user = await this.usersService.update(id, dto);
    const { password, ...result } = user;
    return result;
  }

  @Patch(':id/toggle-active')
  @RequirePermission('usuarios', 'editar')
  @ApiOperation({ summary: 'Activar / desactivar usuario' })
  async toggleActive(@Param('id') id: string, @Req() req: Request & { user: any }) {
    const user = await this.usersService.toggleActive(id, req.user.id);
    const { password, ...result } = user;
    return result;
  }

  @Put(':id/password')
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
  @RequirePermission('usuarios', 'eliminar')
  @RequireMaster('delete_user')
  @ApiOperation({ summary: 'Eliminar usuario (requiere contraseña maestra)' })
  async remove(@Param('id') id: string, @Req() req: Request & { user: any }) {
    await this.usersService.remove(id, req.user.id);
    return { message: 'Usuario eliminado' };
  }

  @Post(':id/avatar')
  @ApiOperation({ summary: 'Subir foto de perfil del usuario' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: memoryStorage(),
      limits: { fileSize: AVATAR_MAX_BYTES },
    }),
  )
  async uploadAvatar(
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
    @Req() req: Request & { user: any },
  ) {
    if (!file) throw new BadRequestException('No se envió ningún archivo');
    const isManager = ['SUPER_ADMIN', 'GERENTE', 'SUBGERENTE'].includes(req.user.role);
    if (req.user.id !== id && !isManager) {
      throw new ForbiddenException('No puedes cambiar la foto de otro usuario');
    }
    this.avatarStorage.validate(file);
    const previous = await this.usersService.findById(id);
    const uploaded = await this.avatarStorage.upload(file);
    const user = await this.usersService.setAvatar(id, uploaded.url);
    // Borrar avatar anterior best-effort (no bloquea la respuesta)
    if (previous.avatar) this.avatarStorage.deleteByUrl(previous.avatar).catch(() => {});
    const { password, ...result } = user;
    return result;
  }

  @Delete(':id/avatar')
  @ApiOperation({ summary: 'Eliminar foto de perfil del usuario' })
  async removeAvatar(@Param('id') id: string, @Req() req: Request & { user: any }) {
    const isManager = ['SUPER_ADMIN', 'GERENTE', 'SUBGERENTE'].includes(req.user.role);
    if (req.user.id !== id && !isManager) {
      throw new ForbiddenException('No puedes cambiar la foto de otro usuario');
    }
    const previous = await this.usersService.findById(id);
    const user = await this.usersService.setAvatar(id, null);
    if (previous.avatar) this.avatarStorage.deleteByUrl(previous.avatar).catch(() => {});
    const { password, ...result } = user;
    return result;
  }
}
