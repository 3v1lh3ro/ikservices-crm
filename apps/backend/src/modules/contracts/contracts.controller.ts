import { Controller, Get, Post, Put, Delete, Param, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation, ApiQuery } from '@nestjs/swagger';
import { ContractsService } from './contracts.service';
import { CreateContractDto } from './dto/create-contract.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { MasterPasswordGuard } from '../../common/guards/master-password.guard';
import { RequirePermission } from '../../common/decorators/permission.decorator';
import { RequireMaster } from '../../common/decorators/require-master.decorator';

@ApiTags('Contracts')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard, PermissionsGuard, MasterPasswordGuard)
@Controller('contracts')
export class ContractsController {
  constructor(private readonly contractsService: ContractsService) {}

  @Post()
  @RequirePermission('contratos', 'crear')
  @ApiOperation({ summary: 'Crear contrato' })
  create(@Body() dto: CreateContractDto) {
    return this.contractsService.create(dto);
  }

  @Get()
  @RequirePermission('contratos', 'ver')
  @ApiOperation({ summary: 'Listar contratos' })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  findAll(@Query('page') page?: number, @Query('limit') limit?: number) {
    return this.contractsService.findAll(page || 1, limit || 50);
  }

  @Get(':id')
  @RequirePermission('contratos', 'ver')
  @ApiOperation({ summary: 'Obtener contrato por ID' })
  findOne(@Param('id') id: string) {
    return this.contractsService.findById(id);
  }

  @Put(':id')
  @RequirePermission('contratos', 'editar')
  @ApiOperation({ summary: 'Actualizar contrato' })
  update(@Param('id') id: string, @Body() data: Partial<CreateContractDto>) {
    return this.contractsService.update(id, data as any);
  }

  @Delete(':id')
  @RequirePermission('contratos', 'eliminar')
  @RequireMaster('delete_contract')
  @ApiOperation({ summary: 'Eliminar contrato (requiere contraseña maestra)' })
  remove(@Param('id') id: string) {
    return this.contractsService.remove(id);
  }
}
