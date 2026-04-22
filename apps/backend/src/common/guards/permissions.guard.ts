import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PERMISSION_KEY } from '../decorators/permission.decorator';
import { PermissionsService } from '../../modules/permissions/permissions.service';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly permissionsService: PermissionsService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const required = this.reflector.getAllAndOverride<{ module: string; action: string }>(
      PERMISSION_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (!required) return true;

    const { user } = context.switchToHttp().getRequest();
    if (!user) throw new ForbiddenException();
    if (user.role === 'SUPER_ADMIN') return true;

    const rp = await this.permissionsService.findByRole(user.role);
    if (!rp) throw new ForbiddenException('Sin permisos configurados para tu rol');

    const allowed = rp.permissions?.[required.module]?.[required.action] === true;
    if (!allowed) {
      throw new ForbiddenException(
        `No tienes permiso para ${required.action} en ${required.module}`,
      );
    }
    return true;
  }
}
