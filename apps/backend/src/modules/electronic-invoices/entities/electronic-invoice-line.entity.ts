import {
  Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn,
} from 'typeorm';
import { ElectronicInvoiceEntity } from './electronic-invoice.entity';

/**
 * Linea/item de un documento electronico. Espeja la hoja
 * "DETALLE DE FACTURA" del export de Procesador XML FE.
 */
@Entity('electronic_invoice_lines')
export class ElectronicInvoiceLineEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => ElectronicInvoiceEntity, (inv) => inv.lines, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'invoiceId' })
  invoice: ElectronicInvoiceEntity;

  @Column({ type: 'uuid' })
  invoiceId: string;

  @Column({ type: 'int' })
  lineNumber: number;

  @Column({ type: 'varchar', length: 100, nullable: true })
  code: string | null; // codigo interno

  @Column({ type: 'varchar', length: 100, nullable: true })
  standardCode: string | null; // StandardItemIdentification

  @Column({ type: 'varchar', length: 1000 })
  description: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  unit: string | null; // unitCode (EA, 94...)

  @Column({ type: 'numeric', precision: 16, scale: 2, default: 0 })
  quantity: string;

  @Column({ type: 'numeric', precision: 16, scale: 2, default: 0 })
  unitPrice: string;

  @Column({ type: 'numeric', precision: 16, scale: 2, default: 0 })
  lineTotal: string; // LineExtensionAmount

  @Column({ type: 'numeric', precision: 6, scale: 2, default: 0 })
  discountPercent: string;

  @Column({ type: 'numeric', precision: 16, scale: 2, default: 0 })
  discount: string;

  @Column({ type: 'numeric', precision: 16, scale: 2, default: 0 })
  surcharge: string;

  @Column({ type: 'numeric', precision: 16, scale: 2, default: 0 })
  ivaBase: string;

  @Column({ type: 'numeric', precision: 16, scale: 2, default: 0 })
  iva: string;

  @Column({ type: 'numeric', precision: 6, scale: 2, default: 0 })
  ivaRate: string;

  @Column({ type: 'numeric', precision: 16, scale: 2, default: 0 })
  incBase: string;

  @Column({ type: 'numeric', precision: 16, scale: 2, default: 0 })
  inc: string;

  @Column({ type: 'numeric', precision: 6, scale: 2, default: 0 })
  incRate: string;
}
