import {
  Controller, Get, Post, Put, Delete, Patch, Param, Body, Query, UseGuards, Req,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { Request } from 'express';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { MasterPasswordGuard } from '../../common/guards/master-password.guard';
import { RequirePermission } from '../../common/decorators/permission.decorator';
import { RequireMaster } from '../../common/decorators/require-master.decorator';
import { PaymentsService } from './payments.service';
import { CreatePaymentDto } from './dto/create-payment.dto';

@ApiTags('Payments')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard, MasterPasswordGuard)
@Controller('payments')
export class PaymentsController {
  constructor(private readonly service: PaymentsService) {}

  @Post()
  @RequirePermission('finanzas', 'crear')
  @ApiOperation({ summary: 'Crear pago / facturación' })
  create(@Body() dto: CreatePaymentDto, @Req() req: Request & { user: any }) {
    return this.service.create(dto, req.user.id);
  }

  @Get()
  @RequirePermission('finanzas', 'ver')
  @ApiOperation({ summary: 'Listar pagos con filtros' })
  @ApiQuery({ name: 'clientId', required: false })
  @ApiQuery({ name: 'processId', required: false })
  @ApiQuery({ name: 'status', required: false })
  findAll(
    @Query('clientId') clientId?: string,
    @Query('processId') processId?: string,
    @Query('status') status?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return this.service.findAll({ clientId, processId, status, page, limit });
  }

  @Get('cartera')
  @RequirePermission('finanzas', 'ver')
  @ApiOperation({ summary: 'Semáforo de cartera por cliente' })
  cartera() {
    return this.service.getCarteraByClient();
  }

  @Post('update-overdue')
  @RequirePermission('finanzas', 'editar')
  @ApiOperation({ summary: 'Marcar pagos vencidos como OVERDUE' })
  async updateOverdue() {
    const affected = await this.service.updateOverdueStatus();
    return { affected };
  }

  @Get(':id')
  @RequirePermission('finanzas', 'ver')
  @ApiOperation({ summary: 'Obtener pago por ID' })
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Patch(':id/register-payment')
  @RequirePermission('finanzas', 'editar')
  @ApiOperation({ summary: 'Registrar pago parcial o total' })
  register(
    @Param('id') id: string,
    @Body() body: { paidAmount: string; receiptFile?: string },
  ) {
    return this.service.registerPayment(id, body.paidAmount, body.receiptFile);
  }

  @Put(':id')
  @RequirePermission('finanzas', 'editar')
  @ApiOperation({ summary: 'Actualizar pago' })
  update(@Param('id') id: string, @Body() data: Partial<CreatePaymentDto>) {
    return this.service.update(id, data as any);
  }

  @Delete(':id')
  @RequirePermission('finanzas', 'eliminar')
  @RequireMaster('delete_payment')
  @ApiOperation({ summary: 'Eliminar pago (requiere contraseña maestra)' })
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
