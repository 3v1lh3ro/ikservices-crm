import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { ClientEntity } from '../../clients/entities/client.entity';
import { UserEntity } from '../../users/entities/user.entity';
import { ProcessStageEntity } from './process-stage.entity';

@Entity('processes')
export class ProcessEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({
    type: 'enum',
    enum: ['MINTIC', 'ACCOUNTING', 'LEGAL', 'COMMERCIAL', 'TECHNICAL', 'MARKETING', 'OPERATIONS'],
  })
  area: string;

  @Column()
  processType: string;

  @ManyToOne(() => ClientEntity)
  @JoinColumn({ name: 'clientId' })
  client: ClientEntity;

  @Column()
  clientId: string;

  @ManyToOne(() => UserEntity)
  @JoinColumn({ name: 'assignedToId' })
  assignedTo: UserEntity;

  @Column()
  assignedToId: string;

  @Column({ type: 'date' })
  startDate: Date;

  @Column({ type: 'date' })
  dueDate: Date;

  @Column({ type: 'enum', enum: ['LOW', 'MEDIUM', 'HIGH', 'URGENT'], default: 'MEDIUM' })
  priority: string;

  @Column({
    type: 'enum',
    enum: ['DIAGNOSTIC', 'PROPOSAL_SENT', 'APPROVED', 'REJECTED', 'IN_EXECUTION', 'COMPLETED', 'SUSPENDED'],
    enumName: 'processes_status_enum',
    default: 'DIAGNOSTIC',
  })
  status: string;

  // Campos de negocio (según doc)
  @Column({ type: 'numeric', precision: 14, scale: 2, nullable: true })
  negotiationValue: string | null;

  @Column({ type: 'varchar', nullable: true })
  paymentReceiptFile: string | null;

  @Column({ type: 'text', nullable: true })
  initialDiagnosis: string | null;

  @ManyToOne(() => UserEntity, { nullable: true })
  @JoinColumn({ name: 'approvedById' })
  approvedBy: UserEntity | null;

  @Column({ type: 'uuid', nullable: true })
  approvedById: string | null;

  @ManyToOne(() => UserEntity, { nullable: true })
  @JoinColumn({ name: 'elaboratedById' })
  elaboratedBy: UserEntity | null;

  @Column({ type: 'uuid', nullable: true })
  elaboratedById: string | null;

  @Column({ type: 'text', nullable: true })
  observations: string | null;

  @OneToMany(() => ProcessStageEntity, (stage) => stage.process, { cascade: true })
  stages: ProcessStageEntity[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
