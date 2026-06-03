import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConsultationEntity } from './entities/consultation.entity';
import { CreateConsultationDto } from './dto/create-consultation.dto';

@Injectable()
export class ConsultationsService {
  constructor(
    @InjectRepository(ConsultationEntity)
    private readonly repo: Repository<ConsultationEntity>,
  ) {}

  private async nextNumber(): Promise<number> {
    const { max } = await this.repo
      .createQueryBuilder('c')
      .select('MAX(c.consultationNumber)', 'max')
      .getRawOne();
    return (Number(max) || 0) + 1;
  }

  async create(dto: CreateConsultationDto): Promise<ConsultationEntity> {
    const consultationNumber = await this.nextNumber();
    return this.repo.save(this.repo.create({ ...dto, consultationNumber }));
  }

  async findAll(page = 1, limit = 50): Promise<{ data: ConsultationEntity[]; total: number }> {
    const [data, total] = await this.repo.findAndCount({
      skip: (page - 1) * limit, take: limit, order: { createdAt: 'DESC' },
    });
    return { data, total };
  }

  async findById(id: string): Promise<ConsultationEntity> {
    const rec = await this.repo.findOne({ where: { id } });
    if (!rec) throw new NotFoundException('Asesoría no encontrada');
    return rec;
  }

  async update(id: string, data: Partial<ConsultationEntity>): Promise<ConsultationEntity> {
    await this.findById(id);
    await this.repo.update(id, data);
    return this.findById(id);
  }

  async remove(id: string): Promise<void> {
    await this.findById(id);
    await this.repo.delete(id);
  }
}
