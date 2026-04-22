import { Entity, PrimaryGeneratedColumn, Column, UpdateDateColumn } from 'typeorm';

@Entity('role_permissions')
export class RolePermissionsEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  role: string;

  @Column({ type: 'jsonb' })
  permissions: Record<string, Record<string, boolean>>;

  @UpdateDateColumn()
  updatedAt: Date;
}
