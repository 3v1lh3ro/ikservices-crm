import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ClientNoteEntity } from './entities/client-note.entity';
import { CreateClientNoteDto } from './dto/create-client-note.dto';

@Injectable()
export class ClientNotesService {
  constructor(
    @InjectRepository(ClientNoteEntity)
    private readonly repo: Repository<ClientNoteEntity>,
  ) {}

  create(dto: CreateClientNoteDto, authorId: string): Promise<ClientNoteEntity> {
    const note = this.repo.create({ ...dto, authorId });
    return this.repo.save(note);
  }

  findByClient(clientId: string): Promise<ClientNoteEntity[]> {
    return this.repo.find({ where: { clientId }, order: { createdAt: 'DESC' } });
  }

  async remove(id: string): Promise<void> {
    const note = await this.repo.findOne({ where: { id } });
    if (!note) throw new NotFoundException('Nota no encontrada');
    await this.repo.delete(id);
  }
}
