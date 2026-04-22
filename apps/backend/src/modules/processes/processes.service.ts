import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProcessEntity } from './entities/process.entity';
import { CreateProcessDto } from './dto/create-process.dto';

@Injectable()
export class ProcessesService {
  constructor(
    @InjectRepository(ProcessEntity)
    private readonly processesRepository: Repository<ProcessEntity>,
  ) {}

  async create(dto: CreateProcessDto): Promise<ProcessEntity> {
    const process = this.processesRepository.create(dto);
    return this.processesRepository.save(process);
  }

  async findAll(page = 1, limit = 20): Promise<{ data: ProcessEntity[]; total: number }> {
    const [data, total] = await this.processesRepository.findAndCount({
      relations: ['client', 'assignedTo', 'stages'],
      skip: (page - 1) * limit,
      take: limit,
      order: { createdAt: 'DESC' },
    });
    return { data, total };
  }

  async findById(id: string): Promise<ProcessEntity> {
    const process = await this.processesRepository.findOne({
      where: { id },
      relations: ['client', 'assignedTo', 'stages'],
    });
    if (!process) throw new NotFoundException('Proceso no encontrado');
    return process;
  }

  async findByClient(clientId: string): Promise<ProcessEntity[]> {
    return this.processesRepository.find({
      where: { clientId },
      relations: ['assignedTo', 'stages'],
      order: { createdAt: 'DESC' },
    });
  }

  async update(id: string, data: Partial<ProcessEntity>): Promise<ProcessEntity> {
    await this.findById(id);
    await this.processesRepository.update(id, data);
    return this.findById(id);
  }
}
