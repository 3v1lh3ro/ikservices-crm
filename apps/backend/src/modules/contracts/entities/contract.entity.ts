import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { UserEntity } from '../../users/entities/user.entity';
import { ClientEntity } from '../../clients/entities/client.entity';

@Entity('contracts')
export class ContractEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  // Consecutivo legible (se calcula en el servicio al crear)
  @Column({ type: 'int', nullable: true })
  contractNumber: number | null;

  @Column({
    type: 'enum',
    enum: ['LABORAL_FIJO', 'LABORAL_INDEFINIDO', 'OBRA_LABOR', 'PRESTACION_SERVICIOS', 'MINISTERIO', 'CONTABLE'],
  })
  contractType: string;

  @Column({ type: 'text' })
  object: string;

  // Contratante: nombre (texto) + vínculo opcional a un cliente
  @Column({ type: 'varchar' })
  contractingParty: string;

  @ManyToOne(() => ClientEntity, { nullable: true, eager: true })
  @JoinColumn({ name: 'clientId' })
  client: ClientEntity | null;

  @Column({ type: 'uuid', nullable: true })
  clientId: string | null;

  // Contratista o empleado
  @Column({ type: 'varchar' })
  contractorName: string;

  @Column({ type: 'varchar' })
  contractorDocument: string;

  @Column({ type: 'varchar', nullable: true })
  position: string | null;

  @Column({ type: 'numeric', default: 0 })
  value: string;

  @Column({ type: 'date' })
  startDate: Date;

  @Column({ type: 'date' })
  endDate: Date;

  @Column({
    type: 'enum',
    enum: ['EN_ELABORACION', 'EN_REVISION', 'APROBADO', 'FIRMADO_VIGENTE', 'POR_VENCER', 'VENCIDO_TERMINADO', 'RENOVADO'],
    default: 'EN_ELABORACION',
  })
  status: string;

  @ManyToOne(() => UserEntity, { nullable: true, eager: true })
  @JoinColumn({ name: 'legalResponsibleId' })
  legalResponsible: UserEntity | null;

  @Column({ type: 'uuid', nullable: true })
  legalResponsibleId: string | null;

  @Column({ type: 'date', nullable: true })
  reviewDate: Date | null;

  // Enlace/referencia al documento firmado (PDF). La carga de archivo real
  // puede integrarse luego con el módulo de Documentos/GCS.
  @Column({ type: 'varchar', nullable: true })
  signedDocumentUrl: string | null;

  @Column({ type: 'boolean', default: false })
  alertEnabled: boolean;

  @Column({ type: 'int', nullable: true })
  alertDays: number | null;

  // Prórrogas u otrosí (texto / referencia)
  @Column({ type: 'text', nullable: true })
  amendments: string | null;

  @Column({ type: 'text', nullable: true })
  observations: string | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
