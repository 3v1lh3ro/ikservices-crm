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

  @Column({ type: 'enum', enum: ['MINTIC', 'ACCOUNTING', 'LEGAL', 'COMMERCIAL', 'TECHNICAL'] })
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
    enum: ['ACTIVE', 'IN_PROGRESS', 'WAITING_CLIENT', 'OVERDUE', 'COMPLETED'],
    default: 'ACTIVE',
  })
  status: string;

  @OneToMany(() => ProcessStageEntity, (stage) => stage.process, { cascade: true })
  stages: ProcessStageEntity[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
