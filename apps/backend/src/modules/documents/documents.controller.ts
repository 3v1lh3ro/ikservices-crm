import {
  Controller, Get, Post, Put, Delete,
  Param, Body, Query, UseGuards,
  UploadedFile, UseInterceptors, BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname, join } from 'path';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiConsumes } from '@nestjs/swagger';
import { DocumentsService } from './documents.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { MasterPasswordGuard } from '../../common/guards/master-password.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { RequireMaster } from '../../common/decorators/require-master.decorator';
import { RequirePermission } from '../../common/decorators/permission.decorator';

const storage = diskStorage({
  destination: join(process.cwd(), 'uploads'),
  filename: (_req, file, cb) => {
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${unique}${extname(file.originalname)}`);
  },
});

@ApiTags('Documents')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard, MasterPasswordGuard)
@Controller('documents')
export class DocumentsController {
  constructor(private readonly documentsService: DocumentsService) {}

  @Post('upload')
  @RequirePermission('documentos', 'crear')
  @ApiOperation({ summary: 'Subir documento' })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file', { storage }))
  async upload(
    @UploadedFile() file: Express.Multer.File,
    @Body() body: {
      name: string;
      area: string;
      folder: string;
      clientId: string;
      processId?: string;
      uploadedById: string;
      expirationDate?: string;
    },
  ) {
    if (!file) throw new BadRequestException('No se envio ningun archivo');
    return this.documentsService.create({
      name: body.name || file.originalname,
      fileName: file.originalname,
      filePath: file.filename,
      area: body.area,
      folder: body.folder,
      clientId: body.clientId,
      processId: body.processId || null,
      uploadedById: body.uploadedById,
      mimeType: file.mimetype,
      fileSize: file.size,
      expirationDate: body.expirationDate ? new Date(body.expirationDate) : null,
      status: 'UPLOADED',
    });
  }

  @Get()
  @RequirePermission('documentos', 'ver')
  @ApiOperation({ summary: 'Listar documentos' })
  findAll(@Query('page') page?: number, @Query('limit') limit?: number) {
    return this.documentsService.findAll(page || 1, limit || 20);
  }

  @Get('client/:clientId')
  @RequirePermission('documentos', 'ver')
  @ApiOperation({ summary: 'Documentos por cliente' })
  findByClient(@Param('clientId') clientId: string) {
    return this.documentsService.findByClient(clientId);
  }

  @Get(':id')
  @RequirePermission('documentos', 'ver')
  @ApiOperation({ summary: 'Obtener documento por ID' })
  findOne(@Param('id') id: string) {
    return this.documentsService.findById(id);
  }

  @Put(':id/status')
  @RequirePermission('documentos', 'editar')
  @ApiOperation({ summary: 'Actualizar estado del documento' })
  updateStatus(@Param('id') id: string, @Body('status') status: string) {
    return this.documentsService.update(id, { status });
  }

  @Delete(':id')
  @RequirePermission('documentos', 'eliminar')
  @RequireMaster('delete_document')
  @ApiOperation({ summary: 'Eliminar documento (requiere contraseña maestra)' })
  remove(@Param('id') id: string) {
    return this.documentsService.remove(id);
  }
}
