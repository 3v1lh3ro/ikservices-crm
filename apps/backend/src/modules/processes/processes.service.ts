import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProcessEntity } from './entities/process.entity';
import { CreateProcessDto } from './dto/create-process.dto';
import { ClientEntity } from '../clients/entities/client.entity';

const REQUIRED_CLIENT_FIELDS: Array<[keyof ClientEntity, string]> = [
  ['companyName', 'Razón social'],
  ['nit', 'NIT'],
  ['legalRepresentative', 'Representante legal'],
  ['phone', 'Teléfono'],
  ['email', 'Correo electrónico'],
  ['companyPhone', 'Teléfono empresa'],
  ['corporateEmail', 'Correo corporativo'],
  ['companyAddress', 'Dirección empresa'],
  ['companyCity', 'Municipio empresa'],
  ['companyWebsite', 'Página web'],
];

// Áreas contables necesitan Grupo NIIF
const NIIF_REQUIRED_AREAS = ['ACCOUNTING'];

@Injectable()
export class ProcessesService {
  constructor(
    @InjectRepository(ProcessEntity)
    private readonly processesRepository: Repository<ProcessEntity>,
    @InjectRepository(ClientEntity)
    private readonly clientsRepository: Repository<ClientEntity>,
  ) {}

  private async validateClientForProcess(clientId: string, area: string): Promise<void> {
    const client = await this.clientsRepository.findOne({ where: { id: clientId } });
    if (!client) throw new NotFoundException('Cliente no encontrado');

    const missing: string[] = [];
    for (const [field, label] of REQUIRED_CLIENT_FIELDS) {
      const value = client[field];
      if (!value || (typeof value === 'string' && !value.trim())) {
        missing.push(label);
      }
    }

    if (NIIF_REQUIRED_AREAS.includes(area) && !client.niifGroup) {
      missing.push('Grupo NIIF (requerido para procesos contables)');
    }

    if (missing.length > 0) {
      throw new BadRequestException({
        message: 'El cliente no tiene datos completos para crear un proceso',
        missingFields: missing,
      });
    }
  }

  async create(dto: CreateProcessDto): Promise<ProcessEntity> {
    await this.validateClientForProcess(dto.clientId, dto.area);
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
