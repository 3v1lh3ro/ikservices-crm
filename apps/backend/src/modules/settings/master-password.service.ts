import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { SettingsService, MASTER_PASSWORD_KEY } from './settings.service';
import { UsersService } from '../users/users.service';

const TOKEN_TTL = '2m';

@Injectable()
export class MasterPasswordService {
  constructor(
    private readonly settings: SettingsService,
    private readonly jwt: JwtService,
    private readonly users: UsersService,
  ) {}

  async isSet(): Promise<boolean> {
    return this.settings.exists(MASTER_PASSWORD_KEY);
  }

  async setInitial(plain: string): Promise<void> {
    if (await this.isSet()) {
      throw new BadRequestException('La contraseña maestra ya está configurada');
    }
    if (plain.length < 8) {
      throw new BadRequestException('La contraseña maestra debe tener al menos 8 caracteres');
    }
    const hash = await bcrypt.hash(plain, 10);
    await this.settings.set(MASTER_PASSWORD_KEY, hash);
  }

  async change(oldPlain: string, newPlain: string): Promise<void> {
    const hash = await this.settings.get(MASTER_PASSWORD_KEY);
    if (!hash) throw new BadRequestException('La contraseña maestra no ha sido configurada aún');
    const ok = await bcrypt.compare(oldPlain, hash);
    if (!ok) throw new UnauthorizedException('Contraseña maestra actual incorrecta');
    if (newPlain.length < 8) {
      throw new BadRequestException('La nueva contraseña debe tener al menos 8 caracteres');
    }
    const newHash = await bcrypt.hash(newPlain, 10);
    await this.settings.set(MASTER_PASSWORD_KEY, newHash);
  }

  /**
   * Restablece la contraseña maestra sin requerir la maestra actual.
   * Para evitar bloqueos permanentes, el GERENTE confirma su identidad con
   * su propia contraseña de inicio de sesión. Tras el reset, la maestra
   * queda "no configurada" y debe definirse de nuevo desde cero.
   */
  async reset(accountPassword: string, userId: string): Promise<void> {
    const user = await this.users.findById(userId);
    const ok = await bcrypt.compare(accountPassword, user.password);
    if (!ok) {
      throw new UnauthorizedException('Tu contraseña de inicio de sesión es incorrecta');
    }
    await this.settings.delete(MASTER_PASSWORD_KEY);
  }

  async verify(plain: string, action: string, userId: string): Promise<string> {
    const hash = await this.settings.get(MASTER_PASSWORD_KEY);
    if (!hash) throw new UnauthorizedException('La contraseña maestra no ha sido configurada');
    const ok = await bcrypt.compare(plain, hash);
    if (!ok) throw new UnauthorizedException('Contraseña maestra incorrecta');
    return this.jwt.sign(
      { sub: userId, action, master: true },
      { expiresIn: TOKEN_TTL },
    );
  }

  verifyToken(token: string, action: string, userId: string): boolean {
    try {
      const payload = this.jwt.verify(token);
      return payload.master === true
        && payload.action === action
        && payload.sub === userId;
    } catch {
      return false;
    }
  }
}
