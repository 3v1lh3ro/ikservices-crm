import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { UserEntity } from '../../users/entities/user.entity';
import { ClientEntity } from '../../clients/entities/client.entity';
import { ActivityCommentEntity } from './activity-comment.entity';

@Entity('activities')
export class ActivityEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ type: 'enum', enum: ['MINTIC', 'ACCOUNTING', 'LEGAL', 'COMMERCIAL', 'TECHNICAL'] })
  area: string;

  @ManyToOne(() => UserEntity)
  @JoinColumn({ name: 'assignedToId' })
  assignedTo: UserEntity;

  @Column()
  assignedToId: string;

  @ManyToOne(() => ClientEntity, { nullable: true })
  @JoinColumn({ name: 'clientId' })
  client: ClientEntity | null;

  @Column({ type: 'varchar', nullable: true })
  clientId: string | null;

  @Column({ type: 'varchar', nullable: true })
  processId: string | null;

  @Column({
    type: 'enum',
    enum: ['PENDING', 'IN_PROGRESS', 'WAITING_CLIENT', 'IN_REVIEW', 'COMPLETED', 'OVERDUE'],
    default: 'PENDING',
  })
  status: string;

  @Column({ type: 'date' })
  startDate: Date;

  @Column({ type: 'date' })
  dueDate: Date;

  // Trimestre de presentación MinTIC (Resolución 175 de 2021): 1T/2T/3T/4T
  @Column({ type: 'varchar', nullable: true })
  reportingQuarter: string | null;

  @Column({ type: 'int', default: 0 })
  progressPercent: number;

  @Column({ default: false })
  isAutomatic: boolean;

  @OneToMany(() => ActivityCommentEntity, (comment) => comment.activity, { cascade: true })
  comments: ActivityCommentEntity[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
