import { Controller, Get, Post, Delete, Param, Body, Req, UseGuards } from '@nestjs/common';
import { Request } from 'express';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { ClientNotesService } from './client-notes.service';
import { CreateClientNoteDto } from './dto/create-client-note.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { RequirePermission } from '../../common/decorators/permission.decorator';

@ApiTags('ClientNotes')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard)
@Controller('client-notes')
export class ClientNotesController {
  constructor(private readonly service: ClientNotesService) {}

  @Post()
  @RequirePermission('clientes', 'crear')
  @ApiOperation({ summary: 'Agregar nota/observación de cliente' })
  create(@Body() dto: CreateClientNoteDto, @Req() req: Request & { user: any }) {
    return this.service.create(dto, req.user.id);
  }

  @Get('client/:clientId')
  @RequirePermission('clientes', 'ver')
  @ApiOperation({ summary: 'Listar notas de un cliente' })
  findByClient(@Param('clientId') clientId: string) {
    return this.service.findByClient(clientId);
  }

  @Delete(':id')
  @RequirePermission('clientes', 'eliminar')
  @ApiOperation({ summary: 'Eliminar nota de cliente' })
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
