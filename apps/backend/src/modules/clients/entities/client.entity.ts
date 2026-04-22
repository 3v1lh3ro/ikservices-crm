import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';

@Entity('clients')
export class ClientEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  fullName: string;

  @Column({ type: 'enum', enum: ['ISP_ACTIVE', 'ISP_IN_CREATION', 'CORPORATE', 'PROSPECT'] })
  clientType: string;

  @Column({ type: 'enum', enum: ['CC', 'CE', 'NIT', 'PASSPORT', 'OTHER'] })
  documentIdType: string;

  @Column()
  documentNumber: string;

  @Column({ type: 'varchar', nullable: true })
  legalRepresentative: string | null;

  @Column({ type: 'varchar', nullable: true })
  economicActivity: string | null;

  @Column({ type: 'date', nullable: true })
  constitutionDate: Date | null;

  // Contacto
  @Column()
  phone: string;

  @Column({ type: 'varchar', nullable: true })
  alternatePhone: string | null;

  @Column()
  email: string;

  @Column()
  address: string;

  @Column()
  city: string;

  @Column()
  department: string;

  @Column({ type: 'varchar', nullable: true })
  postalCode: string | null;

  @Column({ type: 'varchar', nullable: true })
  locationReference: string | null;

  @Column({ type: 'varchar', nullable: true })
  gpsCoordinates: string | null;

  // Origen y preferencias
  @Column({ type: 'enum', enum: ['SOCIAL_MEDIA', 'WEBSITE', 'REFERRAL', 'COMMERCIAL_CALL', 'EVENT', 'ADVERTISING', 'OTHER'] })
  origin: string;

  @Column({ type: 'enum', enum: ['WHATSAPP', 'CALL', 'EMAIL'] })
  contactPreference: string;

  // Clasificacion comercial
  @Column({
    type: 'enum',
    enum: ['ACTIVE', 'INACTIVE', 'DELINQUENT', 'PROSPECT_HOT', 'PROSPECT_WARM', 'PROSPECT_COLD', 'VIP'],
    default: 'PROSPECT_COLD',
  })
  classification: string;

  @Column({ type: 'enum', enum: ['GREEN', 'YELLOW', 'RED', 'BLUE'], default: 'GREEN' })
  trafficLight: string;

  // Datos empresariales
  @Column({ type: 'varchar', nullable: true })
  companyName: string | null;

  @Column({ type: 'varchar', nullable: true })
  nit: string | null;

  @Column({ type: 'enum', enum: ['SAS', 'LTDA', 'NATURAL_PERSON', 'COOPERATIVE', 'SA', 'FOUNDATION', 'OTHER'], nullable: true })
  companyType: string | null;

  @Column({ type: 'varchar', nullable: true })
  companyPhone: string | null;

  @Column({ type: 'varchar', nullable: true })
  corporateEmail: string | null;

  @Column({ type: 'varchar', nullable: true })
  companyAddress: string | null;

  @Column({ type: 'varchar', nullable: true })
  companyCity: string | null;

  @Column({ type: 'varchar', nullable: true })
  companyDepartment: string | null;

  @Column({ type: 'varchar', nullable: true })
  companyWebsite: string | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
