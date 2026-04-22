import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between, Like } from 'typeorm';
import { AuditLogEntity } from './entities/audit-log.entity';

export interface CreateAuditLogDto {
  userId?: string;
  userEmail?: string;
  userName?: string;
  action: string;
  entityType: string;
  entityId?: string;
  entityName?: string;
  details?: Record<string, unknown>;
  ipAddress?: string;
  status?: string;
}

@Injectable()
export class AuditLogsService {
  constructor(
    @InjectRepository(AuditLogEntity)
    private readonly repo: Repository<AuditLogEntity>,
  ) {}

  async log(data: CreateAuditLogDto): Promise<void> {
    const entry = this.repo.create({
      userId: data.userId ?? null,
      userEmail: data.userEmail ?? null,
      userName: data.userName ?? null,
      action: data.action,
      entityType: data.entityType,
      entityId: data.entityId ?? null,
      entityName: data.entityName ?? null,
      details: data.details ?? null,
      ipAddress: data.ipAddress ?? null,
      status: data.status ?? 'SUCCESS',
    });
    await this.repo.save(entry).catch(() => {}); // no lanzar error si falla el log
  }

  async findAll(filters: {
    userId?: string;
    action?: string;
    entityType?: string;
    dateFrom?: string;
    dateTo?: string;
    page?: number;
    limit?: number;
  }) {
    const { userId, action, entityType, dateFrom, dateTo, page = 1, limit = 50 } = filters;
    const where: any = {};

    if (userId) where.userId = userId;
    if (action) where.action = action;
    if (entityType) where.entityType = entityType;
    if (dateFrom && dateTo) {
      where.createdAt = Between(new Date(dateFrom), new Date(dateTo + 'T23:59:59'));
    }

    const [data, total] = await this.repo.findAndCount({
      where,
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit,
    });

    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }
}
