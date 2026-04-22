import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { ProcessEntity } from './process.entity';

@Entity('process_stages')
export class ProcessStageEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column()
  order: number;

  @Column({
    type: 'enum',
    enum: ['ACTIVE', 'IN_PROGRESS', 'WAITING_CLIENT', 'OVERDUE', 'COMPLETED'],
    default: 'ACTIVE',
  })
  status: string;

  @Column({ type: 'date', nullable: true })
  advanceDate: Date | null;

  @Column({ type: 'text', nullable: true })
  observations: string | null;

  @ManyToOne(() => ProcessEntity, (process) => process.stages, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'processId' })
  process: ProcessEntity;

  @Column()
  processId: string;
}
