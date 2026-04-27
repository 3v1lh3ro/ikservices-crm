import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { REQUIRE_MASTER_KEY } from '../decorators/require-master.decorator';
import { MasterPasswordService } from '../../modules/settings/master-password.service';

@Injectable()
export class MasterPasswordGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly masterPassword: MasterPasswordService,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const action = this.reflector.getAllAndOverride<string>(REQUIRE_MASTER_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!action) return true;

    const req = context.switchToHttp().getRequest();
    if (req.user?.role === 'SUPER_ADMIN') return true;

    const token = req.headers['x-master-token'];
    if (!token || typeof token !== 'string') {
      throw new ForbiddenException({
        code: 'MASTER_REQUIRED',
        message: 'Contraseña maestra requerida',
      });
    }
    const userId = req.user?.id;
    if (!userId) {
      throw new ForbiddenException({
        code: 'MASTER_REQUIRED',
        message: 'Sesión inválida',
      });
    }
    const ok = this.masterPassword.verifyToken(token, action, userId);
    if (!ok) {
      throw new ForbiddenException({
        code: 'MASTER_INVALID',
        message: 'Token de contraseña maestra inválido o expirado',
      });
    }
    return true;
  }
}
