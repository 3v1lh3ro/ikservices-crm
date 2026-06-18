import {
  Controller, Get, Post, Delete, Param, Query, Body,
  UseGuards, UseInterceptors, UploadedFiles, BadRequestException,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiConsumes, ApiQuery } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { MasterPasswordGuard } from '../../common/guards/master-password.guard';
import { RequirePermission } from '../../common/decorators/permission.decorator';
import { ElectronicInvoicesService, FindFilters } from './electronic-invoices.service';

@ApiTags('ElectronicInvoices')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard, MasterPasswordGuard)
@Controller('electronic-invoices')
export class ElectronicInvoicesController {
  constructor(private readonly service: ElectronicInvoicesService) {}

  @Post('import')
  @RequirePermission('finanzas', 'crear')
  @ApiOperation({ summary: 'Importar XML de facturas electronicas (DIAN UBL 2.1)' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FilesInterceptor('files', 500, {
      storage: memoryStorage(),
      limits: { fileSize: 10 * 1024 * 1024 }, // 10MB por archivo
      fileFilter: (_req, file, cb) => {
        cb(null, /\.xml$/i.test(file.originalname));
      },
    }),
  )
  async import(
    @UploadedFiles() files: Express.Multer.File[],
    @Body('direction') direction: string,
  ) {
    if (!files || files.length === 0) {
      throw new BadRequestException('No se enviaron archivos XML');
    }
    const dir = direction === 'SENT' ? 'SENT' : 'RECEIVED';
    return this.service.importXmls(
      files.map((f) => ({ originalname: f.originalname, buffer: f.buffer })),
      dir,
    );
  }

  @Post('sync-email')
  @RequirePermission('finanzas', 'crear')
  @ApiOperation({ summary: 'Sincronizar Recibidos desde el buzon de correo (Gmail/IMAP)' })
  async syncEmail(
    @Body()
    body: {
      user?: string;
      password?: string;
      host?: string;
      mailbox?: string;
      since?: string;
      subjectFilter?: string;
    },
  ) {
    const user = body.user || process.env.GMAIL_FE_USER || '';
    const password = body.password || process.env.GMAIL_FE_PASSWORD || '';
    if (!user || !password) {
      throw new BadRequestException(
        'Faltan credenciales: envia user/password o configura GMAIL_FE_USER y GMAIL_FE_PASSWORD',
      );
    }
    return this.service.syncFromEmail({
      user,
      password,
      host: body.host,
      mailbox: body.mailbox,
      since: body.since,
      subjectFilter: body.subjectFilter,
    });
  }

  @Post('sync-portal')
  @RequirePermission('finanzas', 'crear')
  @ApiOperation({ summary: 'Descargar documentos del portal DIAN usando el enlace AuthToken' })
  async syncPortal(
    @Body() body: { link: string; direction?: string; from?: string; to?: string; filterType?: number },
  ) {
    if (!body.link || !/catalogo-vpfe\.dian\.gov\.co\/User\/AuthToken/i.test(body.link)) {
      throw new BadRequestException('Enlace DIAN invalido (debe ser .../User/AuthToken?...)');
    }
    return this.service.syncFromPortal({
      link: body.link.trim(),
      direction: body.direction === 'SENT' ? 'SENT' : 'RECEIVED',
      from: body.from,
      to: body.to,
      filterType: body.filterType,
    });
  }

  @Get()
  @RequirePermission('finanzas', 'ver')
  @ApiOperation({ summary: 'Listar facturas electronicas con filtros' })
  @ApiQuery({ name: 'direction', required: false })
  @ApiQuery({ name: 'from', required: false })
  @ApiQuery({ name: 'to', required: false })
  @ApiQuery({ name: 'search', required: false })
  findAll(@Query() query: FindFilters) {
    return this.service.findAll(query);
  }

  @Get('summary')
  @RequirePermission('finanzas', 'ver')
  @ApiOperation({ summary: 'Totales agregados (conteo, subtotal, IVA, total)' })
  summary(@Query() query: FindFilters) {
    return this.service.summary(query);
  }

  @Get(':id')
  @RequirePermission('finanzas', 'ver')
  @ApiOperation({ summary: 'Detalle de una factura electronica con sus lineas' })
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Delete(':id')
  @RequirePermission('finanzas', 'eliminar')
  @ApiOperation({ summary: 'Eliminar una factura electronica importada' })
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
