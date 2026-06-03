import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CandidateEntity } from './entities/candidate.entity';
import { CreateCandidateDto } from './dto/create-candidate.dto';

@Injectable()
export class CandidatesService {
  constructor(
    @InjectRepository(CandidateEntity)
    private readonly repo: Repository<CandidateEntity>,
  ) {}

  async create(dto: CreateCandidateDto): Promise<CandidateEntity> {
    return this.repo.save(this.repo.create(dto));
  }

  async findAll(page = 1, limit = 50): Promise<{ data: CandidateEntity[]; total: number }> {
    const [data, total] = await this.repo.findAndCount({
      skip: (page - 1) * limit, take: limit, order: { createdAt: 'DESC' },
    });
    return { data, total };
  }

  async findById(id: string): Promise<CandidateEntity> {
    const rec = await this.repo.findOne({ where: { id } });
    if (!rec) throw new NotFoundException('Hoja de vida no encontrada');
    return rec;
  }

  async update(id: string, data: Partial<CandidateEntity>): Promise<CandidateEntity> {
    await this.findById(id);
    await this.repo.update(id, data);
    return this.findById(id);
  }

  async remove(id: string): Promise<void> {
    await this.findById(id);
    await this.repo.delete(id);
  }
}
