import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AccompanimentEntity } from './entities/accompaniment.entity';
import { CreateAccompanimentDto } from './dto/create-accompaniment.dto';

@Injectable()
export class AccompanimentsService {
  constructor(
    @InjectRepository(AccompanimentEntity)
    private readonly repo: Repository<AccompanimentEntity>,
  ) {}

  private async nextNumber(): Promise<number> {
    const { max } = await this.repo
      .createQueryBuilder('a')
      .select('MAX(a.accompanimentNumber)', 'max')
      .getRawOne();
    return (Number(max) || 0) + 1;
  }

  async create(dto: CreateAccompanimentDto): Promise<AccompanimentEntity> {
    const accompanimentNumber = await this.nextNumber();
    return this.repo.save(this.repo.create({ ...dto, accompanimentNumber }));
  }

  async findAll(page = 1, limit = 50): Promise<{ data: AccompanimentEntity[]; total: number }> {
    const [data, total] = await this.repo.findAndCount({
      skip: (page - 1) * limit, take: limit, order: { datetime: 'DESC' },
    });
    return { data, total };
  }

  async findById(id: string): Promise<AccompanimentEntity> {
    const rec = await this.repo.findOne({ where: { id } });
    if (!rec) throw new NotFoundException('Acompañamiento no encontrado');
    return rec;
  }

  async update(id: string, data: Partial<AccompanimentEntity>): Promise<AccompanimentEntity> {
    await this.findById(id);
    await this.repo.update(id, data);
    return this.findById(id);
  }

  async remove(id: string): Promise<void> {
    await this.findById(id);
    await this.repo.delete(id);
  }
}
