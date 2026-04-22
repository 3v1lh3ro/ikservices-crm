import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan } from 'typeorm';
import { PaymentEntity } from './entities/payment.entity';
import { CreatePaymentDto } from './dto/create-payment.dto';

export type CarteraStatus = 'GREEN' | 'YELLOW' | 'RED';

export interface ClienteCartera {
  clientId: string;
  clientName: string;
  totalPending: number;
  totalOverdue: number;
  nextDueDate: Date | null;
  status: CarteraStatus;
  paymentsCount: number;
}

@Injectable()
export class PaymentsService {
  constructor(
    @InjectRepository(PaymentEntity)
    private readonly repo: Repository<PaymentEntity>,
  ) {}

  async create(dto: CreatePaymentDto, registeredById: string): Promise<PaymentEntity> {
    const status = this.deriveStatus(dto.amount, dto.paidAmount ?? '0', new Date(dto.dueDate));
    const payment = this.repo.create({ ...dto, registeredById, status: dto.status ?? status });
    return this.repo.save(payment);
  }

  async findAll(filters: {
    clientId?: string;
    processId?: string;
    status?: string;
    page?: number;
    limit?: number;
  }) {
    const { clientId, processId, status, page = 1, limit = 50 } = filters;
    const where: any = {};
    if (clientId) where.clientId = clientId;
    if (processId) where.processId = processId;
    if (status) where.status = status;

    const [data, total] = await this.repo.findAndCount({
      where,
      relations: ['client', 'process', 'registeredBy'],
      order: { dueDate: 'ASC' },
      skip: (page - 1) * limit,
      take: limit,
    });
    return { data, total, page, limit, totalPages: Math.ceil(total / limit) };
  }

  async findOne(id: string): Promise<PaymentEntity> {
    const payment = await this.repo.findOne({
      where: { id },
      relations: ['client', 'process', 'registeredBy'],
    });
    if (!payment) throw new NotFoundException('Pago no encontrado');
    return payment;
  }

  async update(id: string, data: Partial<PaymentEntity>): Promise<PaymentEntity> {
    const payment = await this.findOne(id);
    const newAmount = data.amount ?? payment.amount;
    const newPaid = data.paidAmount ?? payment.paidAmount;
    const newDue = data.dueDate ?? payment.dueDate;
    const derived = this.deriveStatus(newAmount, newPaid, new Date(newDue));
    await this.repo.update(id, { ...data, status: data.status ?? derived });
    return this.findOne(id);
  }

  async remove(id: string): Promise<void> {
    const payment = await this.findOne(id);
    await this.repo.remove(payment);
  }

  async registerPayment(id: string, paidAmount: string, receiptFile?: string): Promise<PaymentEntity> {
    const payment = await this.findOne(id);
    const current = parseFloat(payment.paidAmount ?? '0');
    const incoming = parseFloat(paidAmount);
    const newPaid = (current + incoming).toFixed(2);
    const total = parseFloat(payment.amount);
    const newStatus = parseFloat(newPaid) >= total ? 'PAID' : 'PARTIAL';
    await this.repo.update(id, {
      paidAmount: newPaid,
      status: newStatus,
      paidDate: newStatus === 'PAID' ? new Date() : payment.paidDate,
      ...(receiptFile ? { receiptFile } : {}),
    });
    return this.findOne(id);
  }

  /** Semáforo de cartera por cliente */
  async getCarteraByClient(): Promise<ClienteCartera[]> {
    const allPayments = await this.repo.find({
      where: [{ status: 'PENDING' }, { status: 'PARTIAL' }, { status: 'OVERDUE' }],
      relations: ['client'],
      order: { dueDate: 'ASC' },
    });

    const map = new Map<string, ClienteCartera>();
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (const p of allPayments) {
      if (!p.client) continue;
      const clientId = p.client.id;
      if (!map.has(clientId)) {
        map.set(clientId, {
          clientId,
          clientName: p.client.fullName,
          totalPending: 0,
          totalOverdue: 0,
          nextDueDate: null,
          status: 'GREEN',
          paymentsCount: 0,
        });
      }
      const entry = map.get(clientId)!;
      const pending = parseFloat(p.amount) - parseFloat(p.paidAmount ?? '0');
      entry.totalPending += pending;
      entry.paymentsCount += 1;

      const due = new Date(p.dueDate);
      if (due < today) {
        entry.totalOverdue += pending;
      }
      if (!entry.nextDueDate || due < entry.nextDueDate) {
        entry.nextDueDate = due;
      }
    }

    // Determinar semáforo
    for (const entry of map.values()) {
      if (entry.totalOverdue > 0) {
        entry.status = 'RED';
      } else if (entry.nextDueDate) {
        const daysToDue = Math.floor((entry.nextDueDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
        entry.status = daysToDue <= 7 ? 'YELLOW' : 'GREEN';
      }
    }

    return Array.from(map.values()).sort((a, b) => {
      const order: Record<CarteraStatus, number> = { RED: 0, YELLOW: 1, GREEN: 2 };
      return order[a.status] - order[b.status];
    });
  }

  /** Recalcula OVERDUE para pagos vencidos */
  async updateOverdueStatus(): Promise<number> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const result = await this.repo
      .createQueryBuilder()
      .update(PaymentEntity)
      .set({ status: 'OVERDUE' })
      .where('status IN (:...statuses)', { statuses: ['PENDING', 'PARTIAL'] })
      .andWhere('"dueDate" < :today', { today: today.toISOString().split('T')[0] })
      .execute();
    return result.affected ?? 0;
  }

  private deriveStatus(amount: string, paid: string, dueDate: Date): string {
    const total = parseFloat(amount);
    const paidNum = parseFloat(paid ?? '0');
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (paidNum >= total) return 'PAID';
    if (paidNum > 0) return 'PARTIAL';
    if (dueDate < today) return 'OVERDUE';
    return 'PENDING';
  }
}
