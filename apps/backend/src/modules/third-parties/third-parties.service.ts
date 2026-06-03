import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ThirdPartyEntity } from './entities/third-party.entity';
import { CreateThirdPartyDto } from './dto/create-third-party.dto';

@Injectable()
export class ThirdPartiesService {
  constructor(
    @InjectRepository(ThirdPartyEntity)
    private readonly repo: Repository<ThirdPartyEntity>,
  ) {}

  async create(dto: CreateThirdPartyDto): Promise<ThirdPartyEntity> {
    return this.repo.save(this.repo.create(dto));
  }

  async findAll(page = 1, limit = 50): Promise<{ data: ThirdPartyEntity[]; total: number }> {
    const [data, total] = await this.repo.findAndCount({
      skip: (page - 1) * limit, take: limit, order: { createdAt: 'DESC' },
    });
    return { data, total };
  }

  async findById(id: string): Promise<ThirdPartyEntity> {
    const rec = await this.repo.findOne({ where: { id } });
    if (!rec) throw new NotFoundException('Tercero no encontrado');
    return rec;
  }

  async update(id: string, data: Partial<ThirdPartyEntity>): Promise<ThirdPartyEntity> {
    await this.findById(id);
    await this.repo.update(id, data);
    return this.findById(id);
  }

  async remove(id: string): Promise<void> {
    await this.findById(id);
    await this.repo.delete(id);
  }
}
