import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { CrcReportEntity } from './crc-report.entity';

@Entity('crc_links')
export class CrcLinkEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => CrcReportEntity, (r) => r.links, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'reportId' })
  report: CrcReportEntity;

  @Column()
  reportId: string;

  @Column({ type: 'varchar', length: 20 })
  idEnlace: string;

  // Topologia: 1=Anillo, 2=Estrella, 3=Malla, 4=Bus, 5=PuntoPunto
  @Column({ type: 'smallint' })
  topologia: number;

  @Column({ type: 'varchar', length: 50, nullable: true })
  idRedTop: string | null;

  // Titular: 1=Propietario, 2=IRU, 3=CapacidadArrendada, 4=FibraCompartida, 5=Otro
  @Column({ type: 'smallint' })
  titular: number;

  @Column({ type: 'bigint', nullable: true })
  capInsMb: string | null;

  @Column({ type: 'bigint', nullable: true })
  capUtMb: string | null;

  @Column({ type: 'int', nullable: true })
  capInsHi: number | null;

  @Column({ type: 'int', nullable: true })
  capUPhi: number | null;

  @Column({ type: 'int', nullable: true })
  capArrHi: number | null;

  @Column({ type: 'int', nullable: true })
  hilosOff: number | null;

  @Column({ type: 'varchar', nullable: true })
  municipio: string | null;

  // Trayectoria de la linea como lista de puntos [lon, lat] en WGS84 (EPSG:4326)
  // La reproyeccion a EPSG:3857 se hace al exportar el GeoPackage.
  @Column({ type: 'jsonb' })
  coords: Array<[number, number]>;
}
