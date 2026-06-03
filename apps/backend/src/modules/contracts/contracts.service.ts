import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ContractEntity } from './entities/contract.entity';
import { CreateContractDto } from './dto/create-contract.dto';

@Injectable()
export class ContractsService {
  constructor(
    @InjectRepository(ContractEntity)
    private readonly repo: Repository<ContractEntity>,
  ) {}

  private async nextNumber(): Promise<number> {
    const { max } = await this.repo
      .createQueryBuilder('c')
      .select('MAX(c.contractNumber)', 'max')
      .getRawOne();
    return (Number(max) || 0) + 1;
  }

  async create(dto: CreateContractDto): Promise<ContractEntity> {
    const contractNumber = await this.nextNumber();
    const contract = this.repo.create({ ...dto, contractNumber });
    return this.repo.save(contract);
  }

  async findAll(page = 1, limit = 50): Promise<{ data: ContractEntity[]; total: number }> {
    const [data, total] = await this.repo.findAndCount({
      skip: (page - 1) * limit,
      take: limit,
      order: { createdAt: 'DESC' },
    });
    return { data, total };
  }

  async findById(id: string): Promise<ContractEntity> {
    const contract = await this.repo.findOne({ where: { id } });
    if (!contract) throw new NotFoundException('Contrato no encontrado');
    return contract;
  }

  async update(id: string, data: Partial<ContractEntity>): Promise<ContractEntity> {
    await this.findById(id);
    await this.repo.update(id, data);
    return this.findById(id);
  }

  async remove(id: string): Promise<void> {
    await this.findById(id);
    await this.repo.delete(id);
  }
}
