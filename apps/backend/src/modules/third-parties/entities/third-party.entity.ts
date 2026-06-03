import {
  Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn,
} from 'typeorm';

@Entity('third_parties')
export class ThirdPartyEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar' })
  name: string;

  @Column({ type: 'varchar' })
  documentNumber: string;

  @Column({ type: 'varchar' })
  legalRepresentative: string;

  @Column({ type: 'varchar' })
  address: string;

  @Column({ type: 'varchar' })
  phone: string;

  @Column({ type: 'varchar' })
  email: string;

  @Column({ type: 'enum', enum: ['ACTIVO', 'INACTIVO', 'EN_VALIDACION'], default: 'EN_VALIDACION' })
  status: string;

  // Documentos soporte (enlaces / referencias: RUT, cámara de comercio, etc.)
  @Column({ type: 'text', nullable: true })
  supportDocuments: string | null;

  @Column({ type: 'text', nullable: true })
  observations: string | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
