import { Injectable, OnModuleInit, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RoleEntity } from './entities/role.entity';
import { CreateRoleDto, UpdateRoleDto } from './dto/role.dto';

interface SystemRoleSeed {
  code: string;
  label: string;
  area: string | null;
  sortOrder: number;
}

const SYSTEM_ROLES: SystemRoleSeed[] = [
  { code: 'SUPER_ADMIN', label: 'Superusuario', area: null, sortOrder: 10 },
  { code: 'GERENTE', label: 'Gerente', area: null, sortOrder: 20 },
  { code: 'SUBGERENTE', label: 'Subgerente', area: null, sortOrder: 30 },
  { code: 'COORDINADORA_MINTIC', label: 'Coordinadora MinTIC', area: 'MINTIC', sortOrder: 40 },
  { code: 'AUXILIAR_MINTIC', label: 'Auxiliar MinTIC', area: 'MINTIC', sortOrder: 50 },
  { code: 'AUXILIAR_CONTABLE', label: 'Auxiliar Contable', area: 'ACCOUNTING', sortOrder: 60 },
  { code: 'CONTADORA_JUNIOR', label: 'Contadora Junior', area: 'ACCOUNTING', sortOrder: 70 },
  { code: 'CONTADORA_SENIOR', label: 'Contadora Senior', area: 'ACCOUNTING', sortOrder: 80 },
  { code: 'COORDINADOR_JURIDICO', label: 'Coordinador Jurídico', area: 'LEGAL', sortOrder: 82 },
  { code: 'AUXILIAR_JURIDICO', label: 'Auxiliar Jurídico', area: 'LEGAL', sortOrder: 84 },
  { code: 'COORDINADOR_SST', label: 'Coordinador SST', area: 'SST', sortOrder: 86 },
  { code: 'AUXILIAR_SST', label: 'Auxiliar SST', area: 'SST', sortOrder: 88 },
  { code: 'EJECUTIVO_SENIOR', label: 'Ejecutivo Senior', area: 'COMMERCIAL', sortOrder: 90 },
  { code: 'EJECUTIVO_JUNIOR', label: 'Ejecutivo Junior', area: 'COMMERCIAL', sortOrder: 100 },
  { code: 'CLIENT', label: 'Cliente (Portal)', area: null, sortOrder: 200 },
];

@Injectable()
export class RolesService implements OnModuleInit {
  constructor(
    @InjectRepository(RoleEntity)
    private readonly repo: Repository<RoleEntity>,
  ) {}

  async onModuleInit() {
    for (const seed of SYSTEM_ROLES) {
      const exists = await this.repo.findOne({ where: { code: seed.code } });
      if (!exists) {
        await this.repo.save({
          ...seed,
          isSystem: true,
          isActive: true,
        });
      } else if (!exists.isSystem) {
        await this.repo.update(exists.id, { isSystem: true });
      }
    }
  }

  findAll(includeInactive = true): Promise<RoleEntity[]> {
    const where = includeInactive ? {} : { isActive: true };
    return this.repo.find({ where, order: { sortOrder: 'ASC', label: 'ASC' } });
  }

  async findByCode(code: string): Promise<RoleEntity | null> {
    return this.repo.findOne({ where: { code } });
  }

  async create(dto: CreateRoleDto): Promise<RoleEntity> {
    const exists = await this.repo.findOne({ where: { code: dto.code } });
    if (exists) throw new ConflictException('Ya existe un rol con ese código');
    const role = this.repo.create({
      code: dto.code,
      label: dto.label,
      area: dto.area ?? null,
      sortOrder: dto.sortOrder ?? 100,
      isSystem: false,
      isActive: true,
    });
    return this.repo.save(role);
  }

  async update(id: string, dto: UpdateRoleDto): Promise<RoleEntity> {
    const role = await this.repo.findOne({ where: { id } });
    if (!role) throw new NotFoundException('Rol no encontrado');
    if (role.isSystem && dto.isActive === false) {
      throw new BadRequestException('No se puede desactivar un rol del sistema');
    }
    const data: Partial<RoleEntity> = {};
    if (dto.label !== undefined) data.label = dto.label;
    if (dto.area !== undefined) data.area = dto.area || null;
    if (dto.isActive !== undefined) data.isActive = dto.isActive;
    if (dto.sortOrder !== undefined) data.sortOrder = dto.sortOrder;
    await this.repo.update(id, data);
    return this.repo.findOneOrFail({ where: { id } });
  }

  async remove(id: string): Promise<void> {
    const role = await this.repo.findOne({ where: { id } });
    if (!role) throw new NotFoundException('Rol no encontrado');
    if (role.isSystem) {
      throw new BadRequestException('No se puede eliminar un rol del sistema');
    }
    await this.repo.delete(id);
  }
}
