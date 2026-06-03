import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn,
  ManyToOne, JoinColumn,
} from 'typeorm';
import { UserEntity } from '../../users/entities/user.entity';

@Entity('accompaniments')
export class AccompanimentEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'int', nullable: true })
  accompanimentNumber: number | null;

  @Column({
    type: 'enum',
    enum: ['AUDIENCIA', 'REUNION', 'DILIGENCIA', 'NEGOCIACION', 'PROCESO_JUDICIAL'],
  })
  type: string;

  @Column({ type: 'timestamp' })
  datetime: Date;

  @Column({ type: 'enum', enum: ['PRESENCIAL', 'VIRTUAL'] })
  modality: string;

  @Column({ type: 'varchar', nullable: true })
  place: string | null;

  @Column({ type: 'varchar' })
  accompaniedParty: string;

  @Column({ type: 'varchar', nullable: true })
  relatedCase: string | null;

  @ManyToOne(() => UserEntity, { nullable: true, eager: true })
  @JoinColumn({ name: 'responsibleLawyerId' })
  responsibleLawyer: UserEntity | null;

  @Column({ type: 'uuid', nullable: true })
  responsibleLawyerId: string | null;

  @Column({ type: 'enum', enum: ['PROGRAMADO', 'REALIZADO', 'CANCELADO'], default: 'PROGRAMADO' })
  status: string;

  @Column({ type: 'varchar', nullable: true })
  resultUrl: string | null;

  @Column({ type: 'text', nullable: true })
  nextSteps: string | null;

  @Column({ type: 'text', nullable: true })
  observations: string | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
