import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Unique,
} from 'typeorm';
import { ClientEntity } from '../../clients/entities/client.entity';
import { CrcNodeEntity } from './crc-node.entity';
import { CrcLinkEntity } from './crc-link.entity';

@Entity('crc_reports')
@Unique(['clientId', 'year', 'quarter'])
export class CrcReportEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => ClientEntity)
  @JoinColumn({ name: 'clientId' })
  client: ClientEntity;

  @Column()
  clientId: string;

  @Column({ type: 'int' })
  year: number;

  @Column({ type: 'smallint' })
  quarter: number;

  @Column({ type: 'varchar', length: 20 })
  nit: string;

  @Column({ type: 'text', nullable: true })
  notes: string | null;

  @OneToMany(() => CrcNodeEntity, (n) => n.report, { cascade: true })
  nodes: CrcNodeEntity[];

  @OneToMany(() => CrcLinkEntity, (l) => l.report, { cascade: true })
  links: CrcLinkEntity[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
