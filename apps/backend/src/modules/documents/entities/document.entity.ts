import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { ClientEntity } from '../../clients/entities/client.entity';
import { UserEntity } from '../../users/entities/user.entity';

@Entity('documents')
export class DocumentEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column()
  fileName: string;

  @Column()
  filePath: string;

  @Column({ type: 'enum', enum: ['MINTIC', 'ACCOUNTING', 'LEGAL', 'COMMERCIAL', 'TECHNICAL'] })
  area: string;

  @Column()
  folder: string;

  @ManyToOne(() => ClientEntity)
  @JoinColumn({ name: 'clientId' })
  client: ClientEntity;

  @Column()
  clientId: string;

  @Column({ type: 'varchar', nullable: true })
  processId: string | null;

  @Column({ default: 1 })
  version: number;

  @Column({
    type: 'enum',
    enum: ['REQUESTED', 'UPLOADED', 'PENDING', 'EXPIRED', 'APPROVED'],
    default: 'PENDING',
  })
  status: string;

  @Column({ type: 'date', nullable: true })
  expirationDate: Date | null;

  @ManyToOne(() => UserEntity)
  @JoinColumn({ name: 'uploadedById' })
  uploadedBy: UserEntity;

  @Column()
  uploadedById: string;

  @Column()
  mimeType: string;

  @Column()
  fileSize: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
