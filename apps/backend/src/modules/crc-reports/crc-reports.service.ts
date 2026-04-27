import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { CrcReportEntity } from './entities/crc-report.entity';
import { CrcNodeEntity } from './entities/crc-node.entity';
import { CrcLinkEntity } from './entities/crc-link.entity';
import { ClientEntity } from '../clients/entities/client.entity';
import { CreateCrcReportDto } from './dto/create-crc-report.dto';

@Injectable()
export class CrcReportsService {
  constructor(
    @InjectRepository(CrcReportEntity)
    private readonly reportsRepo: Repository<CrcReportEntity>,
    @InjectRepository(CrcNodeEntity)
    private readonly nodesRepo: Repository<CrcNodeEntity>,
    @InjectRepository(CrcLinkEntity)
    private readonly linksRepo: Repository<CrcLinkEntity>,
    @InjectRepository(ClientEntity)
    private readonly clientsRepo: Repository<ClientEntity>,
    private readonly dataSource: DataSource,
  ) {}

  async create(dto: CreateCrcReportDto): Promise<CrcReportEntity> {
    const client = await this.clientsRepo.findOne({ where: { id: dto.clientId } });
    if (!client) throw new NotFoundException('Cliente no encontrado');

    const existing = await this.reportsRepo.findOne({
      where: { clientId: dto.clientId, year: dto.year, quarter: dto.quarter },
    });
    if (existing) {
      throw new ConflictException(
        `Ya existe un reporte ${dto.year}-Q${dto.quarter} para este cliente`,
      );
    }

    return this.dataSource.transaction(async (manager) => {
      const report = manager.create(CrcReportEntity, {
        clientId: dto.clientId,
        year: dto.year,
        quarter: dto.quarter,
        nit: (client.nit || '').replace(/[^0-9]/g, ''),
        notes: dto.notes ?? null,
      });
      await manager.save(report);

      if (dto.nodes?.length) {
        const nodes = dto.nodes.map((n) =>
          manager.create(CrcNodeEntity, {
            reportId: report.id,
            idNodo: n.idNodo,
            nombre: n.nombre ?? null,
            municipio: n.municipio ?? null,
            capInsMb: n.capInsMb ?? null,
            capInsIx: n.capInsIx ?? null,
            capInsHi: n.capInsHi ?? null,
            lat: String(n.lat),
            lon: String(n.lon),
          }),
        );
        await manager.save(nodes);
      }

      if (dto.links?.length) {
        const links = dto.links.map((l) =>
          manager.create(CrcLinkEntity, {
            reportId: report.id,
            idEnlace: l.idEnlace,
            topologia: l.topologia,
            idRedTop: l.idRedTop ?? null,
            titular: l.titular,
            capInsMb: l.capInsMb != null ? String(l.capInsMb) : null,
            capUtMb: l.capUtMb != null ? String(l.capUtMb) : null,
            capInsHi: l.capInsHi ?? null,
            capUPhi: l.capUPhi ?? null,
            capArrHi: l.capArrHi ?? null,
            hilosOff: l.hilosOff ?? null,
            municipio: l.municipio ?? null,
            coords: l.coords,
          }),
        );
        await manager.save(links);
      }

      return this.findById(report.id);
    });
  }

  async findAll(
    page = 1,
    limit = 20,
    clientId?: string,
  ): Promise<{ data: CrcReportEntity[]; total: number }> {
    const qb = this.reportsRepo
      .createQueryBuilder('r')
      .leftJoinAndSelect('r.client', 'client')
      .loadRelationCountAndMap('r.nodesCount', 'r.nodes')
      .loadRelationCountAndMap('r.linksCount', 'r.links')
      .orderBy('r.year', 'DESC')
      .addOrderBy('r.quarter', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    if (clientId) qb.andWhere('r.clientId = :clientId', { clientId });

    const [data, total] = await qb.getManyAndCount();
    return { data, total };
  }

  async findById(id: string): Promise<CrcReportEntity> {
    const report = await this.reportsRepo.findOne({
      where: { id },
      relations: ['client', 'nodes', 'links'],
    });
    if (!report) throw new NotFoundException('Reporte no encontrado');
    return report;
  }

  async update(id: string, dto: CreateCrcReportDto): Promise<CrcReportEntity> {
    const existing = await this.findById(id);
    return this.dataSource.transaction(async (manager) => {
      existing.year = dto.year;
      existing.quarter = dto.quarter;
      existing.notes = dto.notes ?? null;
      if (dto.clientId && dto.clientId !== existing.clientId) {
        const client = await this.clientsRepo.findOne({ where: { id: dto.clientId } });
        if (!client) throw new NotFoundException('Cliente no encontrado');
        existing.clientId = dto.clientId;
        existing.nit = (client.nit || '').replace(/[^0-9]/g, '');
      }
      await manager.save(existing);

      await manager.delete(CrcNodeEntity, { reportId: id });
      await manager.delete(CrcLinkEntity, { reportId: id });

      if (dto.nodes?.length) {
        const nodes = dto.nodes.map((n) =>
          manager.create(CrcNodeEntity, {
            reportId: id,
            idNodo: n.idNodo,
            nombre: n.nombre ?? null,
            municipio: n.municipio ?? null,
            capInsMb: n.capInsMb ?? null,
            capInsIx: n.capInsIx ?? null,
            capInsHi: n.capInsHi ?? null,
            lat: String(n.lat),
            lon: String(n.lon),
          }),
        );
        await manager.save(nodes);
      }
      if (dto.links?.length) {
        const links = dto.links.map((l) =>
          manager.create(CrcLinkEntity, {
            reportId: id,
            idEnlace: l.idEnlace,
            topologia: l.topologia,
            idRedTop: l.idRedTop ?? null,
            titular: l.titular,
            capInsMb: l.capInsMb != null ? String(l.capInsMb) : null,
            capUtMb: l.capUtMb != null ? String(l.capUtMb) : null,
            capInsHi: l.capInsHi ?? null,
            capUPhi: l.capUPhi ?? null,
            capArrHi: l.capArrHi ?? null,
            hilosOff: l.hilosOff ?? null,
            municipio: l.municipio ?? null,
            coords: l.coords,
          }),
        );
        await manager.save(links);
      }

      return this.findById(id);
    });
  }

  async remove(id: string): Promise<void> {
    await this.findById(id);
    await this.reportsRepo.delete(id);
  }
}
