import { Controller, Get, Post, Put, Body, UseGuards, Req, UnauthorizedException } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { Request } from 'express';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { MasterPasswordService } from './master-password.service';
import { AuditLogsService } from '../audit-logs/audit-logs.service';

@ApiTags('Master Password')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('master-password')
export class MasterPasswordController {
  constructor(
    private readonly service: MasterPasswordService,
    private readonly audit: AuditLogsService,
  ) {}

  @Get('status')
  @ApiOperation({ summary: 'Indica si la contraseña maestra ya está configurada' })
  async status() {
    return { configured: await this.service.isSet() };
  }

  @Post('setup')
  @Roles('GERENTE')
  @ApiOperation({ summary: 'Configuración inicial de la contraseña maestra' })
  async setup(@Body('password') password: string, @Req() req: Request & { user: any }) {
    await this.service.setInitial(password);
    await this.audit.log({
      userId: req.user.id,
      userEmail: req.user.email,
      action: 'MASTER_PASSWORD_SET',
      entityType: 'settings',
      details: { event: 'initial setup' },
    });
    return { success: true };
  }

  @Put('change')
  @Roles('GERENTE')
  @ApiOperation({ summary: 'Cambiar la contraseña maestra' })
  async change(
    @Body('oldPassword') oldPassword: string,
    @Body('newPassword') newPassword: string,
    @Req() req: Request & { user: any },
  ) {
    await this.service.change(oldPassword, newPassword);
    await this.audit.log({
      userId: req.user.id,
      userEmail: req.user.email,
      action: 'MASTER_PASSWORD_CHANGED',
      entityType: 'settings',
      details: { event: 'password changed' },
    });
    return { success: true };
  }

  @Post('reset')
  @Roles('GERENTE')
  @ApiOperation({ summary: 'Restablece la contraseña maestra confirmando la contraseña de la cuenta' })
  async reset(@Body('password') password: string, @Req() req: Request & { user: any }) {
    await this.service.reset(password, req.user.id);
    await this.audit.log({
      userId: req.user.id,
      userEmail: req.user.email,
      action: 'MASTER_PASSWORD_RESET',
      entityType: 'settings',
      details: { event: 'reset via account password' },
    });
    return { success: true };
  }

  @Post('verify')
  @ApiOperation({ summary: 'Verifica la contraseña maestra y retorna un token para la acción' })
  async verify(
    @Body('password') password: string,
    @Body('action') action: string,
    @Req() req: Request & { user: any },
  ) {
    if (!action) throw new UnauthorizedException('Action is required');
    const token = await this.service.verify(password, action, req.user.id);
    await this.audit.log({
      userId: req.user.id,
      userEmail: req.user.email,
      action: 'MASTER_PASSWORD_USED',
      entityType: 'settings',
      details: { masterAction: action },
    });
    return { token };
  }
}
