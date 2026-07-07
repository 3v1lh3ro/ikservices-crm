import { Injectable, OnModuleInit, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AreaEntity } from './entities/area.entity';
import { CreateAreaDto, UpdateAreaDto } from './dto/area.dto';

const SYSTEM_AREAS: { code: string; label: string; sortOrder: number }[] = [
  { code: 'MINTIC', label: 'MinTIC', sortOrder: 10 },
  { code: 'ACCOUNTING', label: 'Contable', sortOrder: 20 },
  { code: 'LEGAL', label: 'Jurídico', sortOrder: 30 },
  { code: 'SST', label: 'SST', sortOrder: 35 },
  { code: 'COMMERCIAL', label: 'Comercial', sortOrder: 40 },
  { code: 'TECHNICAL', label: 'Técnico', sortOrder: 50 },
  { code: 'MARKETING', label: 'Marketing', sortOrder: 60 },
  { code: 'OPERATIONS', label: 'Operaciones', sortOrder: 70 },
];

@Injectable()
export class AreasService implements OnModuleInit {
  constructor(
    @InjectRepository(AreaEntity)
    private readonly repo: Repository<AreaEntity>,
  ) {}

  async onModuleInit() {
    for (const seed of SYSTEM_AREAS) {
      const exists = await this.repo.findOne({ where: { code: seed.code } });
      if (!exists) {
        await this.repo.save({ ...seed, isSystem: true, isActive: true });
      } else if (!exists.isSystem) {
        await this.repo.update(exists.id, { isSystem: true });
      }
    }
  }

  findAll(includeInactive = true): Promise<AreaEntity[]> {
    const where = includeInactive ? {} : { isActive: true };
    return this.repo.find({ where, order: { sortOrder: 'ASC', label: 'ASC' } });
  }

  async create(dto: CreateAreaDto): Promise<AreaEntity> {
    const exists = await this.repo.findOne({ where: { code: dto.code } });
    if (exists) throw new ConflictException('Ya existe un área con ese código');
    const area = this.repo.create({
      code: dto.code,
      label: dto.label,
      sortOrder: dto.sortOrder ?? 100,
      isSystem: false,
      isActive: true,
    });
    return this.repo.save(area);
  }

  async update(id: string, dto: UpdateAreaDto): Promise<AreaEntity> {
    const area = await this.repo.findOne({ where: { id } });
    if (!area) throw new NotFoundException('Área no encontrada');
    if (area.isSystem && dto.isActive === false) {
      throw new BadRequestException('No se puede desactivar un área del sistema');
    }
    const data: Partial<AreaEntity> = {};
    if (dto.label !== undefined) data.label = dto.label;
    if (dto.isActive !== undefined) data.isActive = dto.isActive;
    if (dto.sortOrder !== undefined) data.sortOrder = dto.sortOrder;
    await this.repo.update(id, data);
    return this.repo.findOneOrFail({ where: { id } });
  }

  async remove(id: string): Promise<void> {
    const area = await this.repo.findOne({ where: { id } });
    if (!area) throw new NotFoundException('Área no encontrada');
    if (area.isSystem) {
      throw new BadRequestException('No se puede eliminar un área del sistema');
    }
    await this.repo.delete(id);
  }
}
