import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { DocumentEntity } from './entities/document.entity';

@Injectable()
export class DocumentsService {
  constructor(
    @InjectRepository(DocumentEntity)
    private readonly documentsRepository: Repository<DocumentEntity>,
  ) {}

  async create(data: Partial<DocumentEntity>): Promise<DocumentEntity> {
    const doc = this.documentsRepository.create(data);
    return this.documentsRepository.save(doc);
  }

  async findAll(page = 1, limit = 20): Promise<{ data: DocumentEntity[]; total: number }> {
    const [data, total] = await this.documentsRepository.findAndCount({
      relations: ['client', 'uploadedBy'],
      skip: (page - 1) * limit,
      take: limit,
      order: { createdAt: 'DESC' },
    });
    return { data, total };
  }

  async findById(id: string): Promise<DocumentEntity> {
    const doc = await this.documentsRepository.findOne({
      where: { id },
      relations: ['client', 'uploadedBy'],
    });
    if (!doc) throw new NotFoundException('Documento no encontrado');
    return doc;
  }

  async findByClient(clientId: string): Promise<DocumentEntity[]> {
    return this.documentsRepository.find({
      where: { clientId },
      order: { area: 'ASC', folder: 'ASC', createdAt: 'DESC' },
    });
  }

  async update(id: string, data: Partial<DocumentEntity>): Promise<DocumentEntity> {
    await this.findById(id);
    await this.documentsRepository.update(id, data);
    return this.findById(id);
  }

  async remove(id: string): Promise<void> {
    await this.findById(id);
    await this.documentsRepository.delete(id);
  }
}
