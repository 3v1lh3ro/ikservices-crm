import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Brackets } from 'typeorm';
import { ElectronicInvoiceEntity } from './entities/electronic-invoice.entity';
import { ElectronicInvoiceLineEntity } from './entities/electronic-invoice-line.entity';
import { UblParserService } from './ubl-parser.service';
import { GmailIngestService, ImapConfig } from './gmail-ingest.service';
import { DianPortalService, PortalSyncOptions } from './dian-portal.service';

export interface ImportResult {
  imported: number;
  duplicated: number;
  failed: { file: string; reason: string }[];
}

export interface FindFilters {
  direction?: 'RECEIVED' | 'SENT';
  documentType?: string;
  issuerNit?: string;
  buyerNit?: string;
  from?: string; // YYYY-MM-DD
  to?: string;
  search?: string;
  page?: number;
  limit?: number;
}

@Injectable()
export class ElectronicInvoicesService {
  constructor(
    @InjectRepository(ElectronicInvoiceEntity)
    private readonly repo: Repository<ElectronicInvoiceEntity>,
    private readonly parser: UblParserService,
    private readonly gmail: GmailIngestService,
    private readonly portal: DianPortalService,
  ) {}

  /**
   * Descarga documentos directamente del portal DIAN usando el enlace AuthToken,
   * y los importa (idempotente por CUFE).
   */
  async syncFromPortal(opts: PortalSyncOptions): Promise<ImportResult> {
    const xmls = await this.portal.fetchXmls(opts);
    if (xmls.length === 0) {
      return { imported: 0, duplicated: 0, failed: [] };
    }
    const direction = opts.direction === 'SENT' ? 'SENT' : 'RECEIVED';
    return this.importXmls(xmls, direction);
  }

  /**
   * Sincroniza Recibidos desde el buzon de correo: descarga los XML adjuntos
   * y los importa (idempotente por CUFE).
   */
  async syncFromEmail(config: ImapConfig): Promise<ImportResult> {
    const xmls = await this.gmail.fetchXmlAttachments(config);
    if (xmls.length === 0) {
      return { imported: 0, duplicated: 0, failed: [] };
    }
    return this.importXmls(xmls, 'RECEIVED');
  }

  /**
   * Importa un lote de XML. Idempotente: si el CUFE ya existe, lo cuenta como
   * duplicado y no lo vuelve a guardar.
   */
  async importXmls(
    files: { originalname: string; buffer: Buffer }[],
    direction: 'RECEIVED' | 'SENT',
  ): Promise<ImportResult> {
    const result: ImportResult = { imported: 0, duplicated: 0, failed: [] };

    for (const file of files) {
      try {
        const xml = file.buffer.toString('utf8');
        const parsed = this.parser.parse(xml, file.originalname);

        const exists = await this.repo.exist({ where: { cufe: parsed.cufe } });
        if (exists) {
          result.duplicated++;
          continue;
        }

        const entity = this.repo.create({
          direction,
          documentType: parsed.documentType,
          typeCode: parsed.typeCode,
          cufe: parsed.cufe,
          prefix: parsed.prefix,
          number: parsed.number,
          issueDate: parsed.issueDate,
          issueTime: parsed.issueTime,
          currency: parsed.currency,
          issuerName: parsed.issuerName,
          issuerNit: parsed.issuerNit,
          issuerTaxLevel: parsed.issuerTaxLevel,
          buyerName: parsed.buyerName,
          buyerNit: parsed.buyerNit,
          buyerTaxLevel: parsed.buyerTaxLevel,
          subtotal: parsed.subtotal,
          taxableAmount: parsed.taxableAmount,
          iva: parsed.iva,
          ivaRate: parsed.ivaRate,
          ica: parsed.ica,
          inc: parsed.inc,
          reteIva: parsed.reteIva,
          reteIca: parsed.reteIca,
          totalTax: parsed.totalTax,
          total: parsed.total,
          paymentMeans: parsed.paymentMeans,
          qrCode: parsed.qrCode,
          authorization: parsed.authorization,
          sourceFileName: file.originalname,
          lines: parsed.lines.map((l) =>
            Object.assign(new ElectronicInvoiceLineEntity(), l),
          ),
        });

        await this.repo.save(entity);
        result.imported++;
      } catch (e) {
        result.failed.push({
          file: file.originalname,
          reason: (e as Error).message,
        });
      }
    }

    return result;
  }

  async findAll(filters: FindFilters) {
    const page = Math.max(1, Number(filters.page) || 1);
    const limit = Math.min(200, Math.max(1, Number(filters.limit) || 50));

    const qb = this.repo.createQueryBuilder('inv');

    if (filters.direction) qb.andWhere('inv.direction = :direction', { direction: filters.direction });
    if (filters.documentType) qb.andWhere('inv.documentType = :dt', { dt: filters.documentType });
    if (filters.issuerNit) qb.andWhere('inv.issuerNit = :init', { init: filters.issuerNit });
    if (filters.buyerNit) qb.andWhere('inv.buyerNit = :bnit', { bnit: filters.buyerNit });
    if (filters.from) qb.andWhere('inv.issueDate >= :from', { from: filters.from });
    if (filters.to) qb.andWhere('inv.issueDate <= :to', { to: filters.to });
    if (filters.search) {
      qb.andWhere(
        new Brackets((w) => {
          w.where('inv.number ILIKE :s', { s: `%${filters.search}%` })
            .orWhere('inv.issuerName ILIKE :s', { s: `%${filters.search}%` })
            .orWhere('inv.buyerName ILIKE :s', { s: `%${filters.search}%` })
            .orWhere('inv.cufe ILIKE :s', { s: `%${filters.search}%` });
        }),
      );
    }

    qb.orderBy('inv.issueDate', 'DESC').addOrderBy('inv.number', 'DESC');
    qb.skip((page - 1) * limit).take(limit);

    const [data, total] = await qb.getManyAndCount();
    return { data, total, page, limit, pages: Math.ceil(total / limit) };
  }

  findOne(id: string) {
    return this.repo.findOne({ where: { id }, relations: ['lines'] });
  }

  remove(id: string) {
    return this.repo.delete(id);
  }

  /** Totales agregados para tarjetas/resumen. */
  async summary(filters: FindFilters) {
    const qb = this.repo.createQueryBuilder('inv');
    if (filters.direction) qb.andWhere('inv.direction = :direction', { direction: filters.direction });
    if (filters.from) qb.andWhere('inv.issueDate >= :from', { from: filters.from });
    if (filters.to) qb.andWhere('inv.issueDate <= :to', { to: filters.to });

    const row = await qb
      .select('COUNT(*)', 'count')
      .addSelect('COALESCE(SUM(inv.subtotal),0)', 'subtotal')
      .addSelect('COALESCE(SUM(inv.iva),0)', 'iva')
      .addSelect('COALESCE(SUM(inv.total),0)', 'total')
      .getRawOne();

    return {
      count: Number(row.count),
      subtotal: row.subtotal,
      iva: row.iva,
      total: row.total,
    };
  }
}
