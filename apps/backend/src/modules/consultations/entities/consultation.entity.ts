import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn,
  ManyToOne, JoinColumn,
} from 'typeorm';
import { UserEntity } from '../../users/entities/user.entity';

@Entity('consultations')
export class ConsultationEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'int', nullable: true })
  consultationNumber: number | null;

  @Column({ type: 'date' })
  requestDate: Date;

  @Column({ type: 'varchar' })
  requester: string;

  @Column({
    type: 'enum',
    enum: ['LABORAL', 'CONTRACTUAL', 'CIVIL', 'ADMINISTRATIVA', 'COMERCIAL', 'OTRA'],
  })
  subject: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'enum', enum: ['VERBAL', 'ESCRITA'] })
  modality: string;

  @ManyToOne(() => UserEntity, { nullable: true, eager: true })
  @JoinColumn({ name: 'assignedLawyerId' })
  assignedLawyer: UserEntity | null;

  @Column({ type: 'uuid', nullable: true })
  assignedLawyerId: string | null;

  @Column({ type: 'enum', enum: ['RECIBIDA', 'EN_TRAMITE', 'RESUELTA'], default: 'RECIBIDA' })
  status: string;

  @Column({ type: 'date', nullable: true })
  responseDate: Date | null;

  @Column({ type: 'varchar', nullable: true })
  conceptUrl: string | null;

  @Column({ type: 'text', nullable: true })
  observations: string | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
