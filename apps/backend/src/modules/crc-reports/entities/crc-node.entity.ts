import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { CrcReportEntity } from './crc-report.entity';

@Entity('crc_nodes')
export class CrcNodeEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => CrcReportEntity, (r) => r.nodes, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'reportId' })
  report: CrcReportEntity;

  @Column()
  reportId: string;

  @Column({ type: 'varchar', length: 64 })
  idNodo: string;

  @Column({ type: 'int', nullable: true })
  capInsMb: number | null;

  @Column({ type: 'int', nullable: true })
  capInsIx: number | null;

  @Column({ type: 'int', nullable: true })
  capInsHi: number | null;

  @Column({ type: 'numeric', precision: 10, scale: 7 })
  lat: string;

  @Column({ type: 'numeric', precision: 10, scale: 7 })
  lon: string;

  @Column({ type: 'varchar', nullable: true })
  municipio: string | null;

  @Column({ type: 'varchar', nullable: true })
  nombre: string | null;
}
