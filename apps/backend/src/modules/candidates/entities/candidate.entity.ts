import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn,
  ManyToOne, JoinColumn,
} from 'typeorm';
import { UserEntity } from '../../users/entities/user.entity';

@Entity('candidates')
export class CandidateEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar' })
  fullName: string;

  @Column({ type: 'enum', enum: ['CC', 'CE', 'PASSPORT', 'OTHER'], default: 'CC' })
  documentType: string;

  @Column({ type: 'varchar' })
  documentNumber: string;

  @Column({ type: 'varchar' })
  appliedPosition: string;

  @Column({ type: 'varchar' })
  phone: string;

  @Column({ type: 'varchar' })
  email: string;

  @Column({ type: 'date' })
  receptionDate: Date;

  @ManyToOne(() => UserEntity, { nullable: true, eager: true })
  @JoinColumn({ name: 'reviewerId' })
  reviewer: UserEntity | null;

  @Column({ type: 'uuid', nullable: true })
  reviewerId: string | null;

  @Column({
    type: 'enum',
    enum: ['PENDIENTE', 'EN_REVISION', 'APROBADA', 'RECHAZADA', 'INCOMPLETA'],
    default: 'PENDIENTE',
  })
  status: string;

  // Checklist de documentos solicitados (lista de ítems marcados)
  @Column({ type: 'text', array: true, default: '{}' })
  documentsChecklist: string[];

  @Column({ type: 'text', nullable: true })
  observations: string | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
