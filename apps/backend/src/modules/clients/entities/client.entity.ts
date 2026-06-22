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

  @Column({
    type: 'enum',
    enum: ['ISP', 'CLIENTE_ACTIVO', 'CLIENTE_EN_PROCESO', 'CLIENTE_POTENCIAL',
           'CLIENTE_INACTIVO', 'CLIENTE_MOROSO', 'CLIENTE_CORPORATIVO', 'CLIENTE_ALIADO',
           'CLIENTE_GUBERNAMENTAL', 'CLIENTE_INTERNACIONAL', 'PROSPECTO_FRIO',
           'CLIENTE_SUSPENDIDO', 'CLIENTE_PERDIDO', 'REFERIDO'],
  })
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
  @Column({
    type: 'enum',
    enum: ['REFERIDO', 'BASE_DATOS_DATIC', 'EVENTO', 'REDES_SOCIALES', 'PAGINA_WEB',
           'WHATSAPP', 'LLAMADA_FRIA', 'EMAIL_MARKETING', 'ALIANZAS', 'PUBLICIDAD_PAGA',
           'RECOMPRA', 'ONE_TO_ONE', 'VISITA_PRESENCIAL', 'OTRO'],
  })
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

  // Estado operativo del cliente: ACTIVO / INACTIVO
  @Column({ type: 'varchar', default: 'ACTIVO' })
  status: string;

  // Vinculación comercial
  @Column({ type: 'date', nullable: true })
  startDate: Date | null;

  @Column({ type: 'date', nullable: true })
  endDate: Date | null;

  @Column({ type: 'varchar', nullable: true })
  commercialName: string | null;

  // Seguimiento comercial (prospectos / cotizaciones)
  // NO_CONTRATADO | COTIZADO | EN_SEGUIMIENTO | PERDIDO | CONTRATADO
  @Column({ type: 'varchar', nullable: true })
  commercialStatus: string | null;

  // Área de interés del prospecto: MINTIC | ACCOUNTING | LEGAL | COMMERCIAL
  @Column({ type: 'varchar', nullable: true })
  commercialArea: string | null;

  // Observación: proceso cotizado / contratado y qué pasó con el cliente
  @Column({ type: 'text', nullable: true })
  commercialNotes: string | null;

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

  // NIIF / DIAN / CIIU
  @Column({
    type: 'enum',
    enum: ['GRUPO_I', 'GRUPO_II', 'GRUPO_III'],
    nullable: true,
  })
  niifGroup: string | null;

  @Column({
    type: 'enum',
    enum: ['COMUN', 'SIMPLIFICADO', 'ESPECIAL', 'GRAN_CONTRIBUYENTE', 'REGIMEN_SIMPLE', 'NO_RESPONSABLE_IVA'],
    nullable: true,
  })
  taxRegime: string | null;

  @Column({ type: 'text', array: true, default: '{}' })
  dianResponsibilities: string[];

  @Column({ type: 'varchar', nullable: true })
  ciiuCode: string | null;

  @Column({ type: 'varchar', nullable: true })
  ciiuDescription: string | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
