import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn,
  OneToMany, ManyToOne, JoinColumn, Index,
} from 'typeorm';
import { ClientEntity } from '../../clients/entities/client.entity';
import { ElectronicInvoiceLineEntity } from './electronic-invoice-line.entity';

/**
 * Cabecera de un documento electronico (Factura o Nota Credito) descargado
 * del portal DIAN. Una fila por documento; el CUFE/CUDE garantiza unicidad
 * para que reimportar el mismo XML no duplique registros.
 */
@Entity('electronic_invoices')
export class ElectronicInvoiceEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // 'RECEIVED' (Recibidos) | 'SENT' (Enviados)
  @Column({ type: 'enum', enum: ['RECEIVED', 'SENT'], default: 'RECEIVED' })
  direction: 'RECEIVED' | 'SENT';

  // 'INVOICE' (Factura electronica) | 'CREDIT_NOTE' (Nota credito) | 'DEBIT_NOTE'
  @Column({ type: 'enum', enum: ['INVOICE', 'CREDIT_NOTE', 'DEBIT_NOTE'], default: 'INVOICE' })
  documentType: 'INVOICE' | 'CREDIT_NOTE' | 'DEBIT_NOTE';

  // Codigo DIAN del tipo (01 factura venta, 91 nota credito, etc.)
  @Column({ type: 'varchar', length: 10, nullable: true })
  typeCode: string | null;

  @Index({ unique: true })
  @Column({ type: 'varchar', length: 100 })
  cufe: string; // CUFE (facturas) o CUDE (notas)

  @Column({ type: 'varchar', length: 20, nullable: true })
  prefix: string | null;

  @Column({ type: 'varchar', length: 40 })
  number: string; // numero completo tal cual cbc:ID (ej. FE654)

  @Column({ type: 'date' })
  issueDate: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  issueTime: string | null;

  @Column({ type: 'varchar', length: 5, default: 'COP' })
  currency: string;

  // --- Emisor ---
  @Column({ type: 'varchar', length: 255 })
  issuerName: string;

  @Index()
  @Column({ type: 'varchar', length: 30 })
  issuerNit: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  issuerTaxLevel: string | null; // R-99-PN, O-13;O-15...

  // --- Comprador ---
  @Column({ type: 'varchar', length: 255 })
  buyerName: string;

  @Index()
  @Column({ type: 'varchar', length: 30 })
  buyerNit: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  buyerTaxLevel: string | null;

  // --- Totales (texto numerico, igual que PaymentEntity) ---
  @Column({ type: 'numeric', precision: 16, scale: 2, default: 0 })
  subtotal: string; // LineExtensionAmount

  @Column({ type: 'numeric', precision: 16, scale: 2, default: 0 })
  taxableAmount: string; // base gravable

  @Column({ type: 'numeric', precision: 16, scale: 2, default: 0 })
  iva: string;

  @Column({ type: 'numeric', precision: 6, scale: 2, nullable: true })
  ivaRate: string | null;

  @Column({ type: 'numeric', precision: 16, scale: 2, default: 0 })
  ica: string;

  @Column({ type: 'numeric', precision: 16, scale: 2, default: 0 })
  inc: string;

  @Column({ type: 'numeric', precision: 16, scale: 2, default: 0 })
  reteIva: string;

  @Column({ type: 'numeric', precision: 16, scale: 2, default: 0 })
  reteIca: string;

  @Column({ type: 'numeric', precision: 16, scale: 2, default: 0 })
  totalTax: string;

  @Column({ type: 'numeric', precision: 16, scale: 2, default: 0 })
  total: string; // PayableAmount

  // Forma de pago: 'CONTADO' | 'CREDITO'
  @Column({ type: 'varchar', length: 20, nullable: true })
  paymentMeans: string | null;

  @Column({ type: 'varchar', length: 1500, nullable: true })
  qrCode: string | null;

  @Column({ type: 'varchar', length: 60, nullable: true })
  authorization: string | null; // InvoiceAuthorization DIAN

  // Nombre del archivo XML original (trazabilidad)
  @Column({ type: 'varchar', length: 255, nullable: true })
  sourceFileName: string | null;

  // Cliente del CRM asociado (opcional, se resuelve por NIT mas adelante)
  @ManyToOne(() => ClientEntity, { nullable: true })
  @JoinColumn({ name: 'clientId' })
  client: ClientEntity | null;

  @Column({ type: 'uuid', nullable: true })
  clientId: string | null;

  @OneToMany(() => ElectronicInvoiceLineEntity, (line) => line.invoice, {
    cascade: true,
  })
  lines: ElectronicInvoiceLineEntity[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
