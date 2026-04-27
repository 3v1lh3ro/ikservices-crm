import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { CrcReportsService } from './crc-reports.service';
import { CreateCrcReportDto } from './dto/create-crc-report.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { MasterPasswordGuard } from '../../common/guards/master-password.guard';
import { RequirePermission } from '../../common/decorators/permission.decorator';
import { RequireMaster } from '../../common/decorators/require-master.decorator';

@ApiTags('CRC Reports')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard, MasterPasswordGuard)
@Controller('crc-reports')
export class CrcReportsController {
  constructor(private readonly service: CrcReportsService) {}

  @Post()
  @RequirePermission('reportes_crc', 'crear')
  @ApiOperation({ summary: 'Crear reporte CRC (fibra optica transporte)' })
  create(@Body() dto: CreateCrcReportDto) {
    return this.service.create(dto);
  }

  @Get()
  @RequirePermission('reportes_crc', 'ver')
  @ApiOperation({ summary: 'Listar reportes CRC' })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  @ApiQuery({ name: 'clientId', required: false })
  findAll(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('clientId') clientId?: string,
  ) {
    return this.service.findAll(page || 1, limit || 20, clientId);
  }

  @Get(':id')
  @RequirePermission('reportes_crc', 'ver')
  @ApiOperation({ summary: 'Obtener reporte CRC por ID (con nodos y enlaces)' })
  findOne(@Param('id') id: string) {
    return this.service.findById(id);
  }

  @Put(':id')
  @RequirePermission('reportes_crc', 'editar')
  @ApiOperation({ summary: 'Actualizar reporte CRC (reemplaza nodos y enlaces)' })
  update(@Param('id') id: string, @Body() dto: CreateCrcReportDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  @RequirePermission('reportes_crc', 'eliminar')
  @RequireMaster('delete_crc_report')
  @ApiOperation({ summary: 'Eliminar reporte CRC (requiere contrasena maestra)' })
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
