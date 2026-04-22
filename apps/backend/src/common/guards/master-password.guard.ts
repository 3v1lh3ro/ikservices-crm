import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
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
    const token = req.headers['x-master-token'];
    if (!token || typeof token !== 'string') {
      throw new UnauthorizedException('Contraseña maestra requerida');
    }
    const userId = req.user?.id;
    if (!userId) throw new UnauthorizedException();
    const ok = this.masterPassword.verifyToken(token, action, userId);
    if (!ok) throw new UnauthorizedException('Token de contraseña maestra inválido o expirado');
    return true;
  }
}
