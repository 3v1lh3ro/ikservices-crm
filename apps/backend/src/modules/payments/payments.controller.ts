import {
  Controller, Get, Post, Put, Delete, Patch, Param, Body, Query, UseGuards, Req,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { Request } from 'express';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { MasterPasswordGuard } from '../../common/guards/master-password.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { RequireMaster } from '../../common/decorators/require-master.decorator';
import { PaymentsService } from './payments.service';
import { CreatePaymentDto } from './dto/create-payment.dto';

const STAFF_ACCOUNTING = ['GERENTE', 'SUBGERENTE', 'CONTADORA_JUNIOR', 'CONTADORA_SENIOR', 'AUXILIAR_CONTABLE'];
const ADMIN_PAGOS = ['GERENTE', 'SUBGERENTE', 'CONTADORA_SENIOR'];

@ApiTags('Payments')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard, MasterPasswordGuard)
@Controller('payments')
export class PaymentsController {
  constructor(private readonly service: PaymentsService) {}

  @Post()
  @Roles(...STAFF_ACCOUNTING)
  @ApiOperation({ summary: 'Crear pago / facturación' })
  create(@Body() dto: CreatePaymentDto, @Req() req: Request & { user: any }) {
    return this.service.create(dto, req.user.id);
  }

  @Get()
  @Roles(...STAFF_ACCOUNTING, 'COORDINADORA_MINTIC', 'EJECUTIVO_SENIOR', 'EJECUTIVO_JUNIOR')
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
  @Roles(...STAFF_ACCOUNTING, 'EJECUTIVO_SENIOR')
  @ApiOperation({ summary: 'Semáforo de cartera por cliente' })
  cartera() {
    return this.service.getCarteraByClient();
  }

  @Post('update-overdue')
  @Roles(...ADMIN_PAGOS)
  @ApiOperation({ summary: 'Marcar pagos vencidos como OVERDUE' })
  async updateOverdue() {
    const affected = await this.service.updateOverdueStatus();
    return { affected };
  }

  @Get(':id')
  @Roles(...STAFF_ACCOUNTING, 'COORDINADORA_MINTIC', 'EJECUTIVO_SENIOR', 'EJECUTIVO_JUNIOR')
  @ApiOperation({ summary: 'Obtener pago por ID' })
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Patch(':id/register-payment')
  @Roles(...STAFF_ACCOUNTING)
  @ApiOperation({ summary: 'Registrar pago parcial o total' })
  register(
    @Param('id') id: string,
    @Body() body: { paidAmount: string; receiptFile?: string },
  ) {
    return this.service.registerPayment(id, body.paidAmount, body.receiptFile);
  }

  @Put(':id')
  @Roles(...ADMIN_PAGOS)
  @ApiOperation({ summary: 'Actualizar pago' })
  update(@Param('id') id: string, @Body() data: Partial<CreatePaymentDto>) {
    return this.service.update(id, data as any);
  }

  @Delete(':id')
  @Roles(...ADMIN_PAGOS)
  @RequireMaster('delete_payment')
  @ApiOperation({ summary: 'Eliminar pago (requiere contraseña maestra)' })
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
