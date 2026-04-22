import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';
import { AuditLogsService } from '../audit-logs/audit-logs.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly auditService: AuditLogsService,
  ) {}

  async login(email: string, password: string, ip?: string) {
    const user = await this.usersService.findByEmail(email);

    if (!user || !(await bcrypt.compare(password, user.password))) {
      await this.auditService.log({
        userEmail: email,
        action: 'LOGIN',
        entityType: 'auth',
        entityName: email,
        ipAddress: ip,
        status: 'FAILED',
      });
      throw new UnauthorizedException('Credenciales invalidas');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('Usuario inactivo');
    }

    await this.auditService.log({
      userId: user.id,
      userEmail: user.email,
      userName: `${user.firstName} ${user.lastName}`,
      action: 'LOGIN',
      entityType: 'auth',
      entityName: `${user.firstName} ${user.lastName}`,
      ipAddress: ip,
      status: 'SUCCESS',
    });

    const payload = { sub: user.id, email: user.email, role: user.role };
    const { password: _, ...userWithoutPassword } = user;

    return {
      accessToken: this.jwtService.sign(payload),
      user: userWithoutPassword,
    };
  }
}
