import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';

@Entity('users')
export class UserEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  firstName: string;

  @Column()
  lastName: string;

  @Column({ unique: true })
  email: string;

  @Column()
  password: string;

  @Column({
    type: 'enum',
    enum: ['SUPER_ADMIN', 'GERENTE', 'SUBGERENTE', 'COORDINADORA_MINTIC', 'AUXILIAR_MINTIC',
           'AUXILIAR_CONTABLE', 'CONTADORA_JUNIOR', 'CONTADORA_SENIOR',
           'EJECUTIVO_SENIOR', 'EJECUTIVO_JUNIOR', 'CLIENT'],
  })
  role: string;

  @Column({
    type: 'enum',
    enum: ['MINTIC', 'ACCOUNTING', 'LEGAL', 'COMMERCIAL', 'TECHNICAL', 'MARKETING', 'OPERATIONS'],
    nullable: true,
  })
  area: string | null;

  @Column({ default: true })
  isActive: boolean;

  @Column({ type: 'varchar', nullable: true })
  avatar: string | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
