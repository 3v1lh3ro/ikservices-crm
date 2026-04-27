import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RolePermissionsEntity } from './permissions.entity';

export type ModulePermissions = Record<string, boolean>;
export type RolePermissionsMap = Record<string, ModulePermissions>;

const STAFF_ROLES = [
  'GERENTE', 'SUBGERENTE', 'COORDINADORA_MINTIC', 'AUXILIAR_MINTIC',
  'AUXILIAR_CONTABLE', 'CONTADORA_JUNIOR', 'CONTADORA_SENIOR',
  'EJECUTIVO_SENIOR', 'EJECUTIVO_JUNIOR', 'CLIENT',
];

const FULL = { ver: true, crear: true, editar: true, eliminar: true };
const READ_ONLY = { ver: true, crear: false, editar: false, eliminar: false };
const WRITE = { ver: true, crear: true, editar: true, eliminar: false };
const NO = { ver: false, crear: false, editar: false, eliminar: false };

const DEFAULTS: Record<string, RolePermissionsMap> = {
  GERENTE: {
    dashboard: { ver: true },
    clientes: FULL,
    procesos: FULL,
    actividades: FULL,
    documentos: FULL,
    finanzas: FULL,
    usuarios: FULL,
    auditoria: { ver: true },
    permisos: { ver: true, editar: true },
    reportes_crc: FULL,
  },
  SUBGERENTE: {
    dashboard: { ver: true },
    clientes: WRITE,
    procesos: WRITE,
    actividades: WRITE,
    documentos: WRITE,
    finanzas: WRITE,
    usuarios: { ver: true, crear: false, editar: false, eliminar: false },
    auditoria: { ver: true },
    permisos: { ver: false, editar: false },
    reportes_crc: WRITE,
  },
  COORDINADORA_MINTIC: {
    dashboard: { ver: true },
    clientes: { ver: true, crear: true, editar: true, eliminar: false },
    procesos: FULL,
    actividades: FULL,
    documentos: WRITE,
    finanzas: READ_ONLY,
    usuarios: NO,
    auditoria: { ver: false },
    permisos: { ver: false, editar: false },
    reportes_crc: FULL,
  },
  AUXILIAR_MINTIC: {
    dashboard: { ver: true },
    clientes: READ_ONLY,
    procesos: { ver: true, crear: false, editar: true, eliminar: false },
    actividades: WRITE,
    documentos: { ver: true, crear: true, editar: false, eliminar: false },
    finanzas: NO,
    usuarios: NO,
    auditoria: { ver: false },
    permisos: { ver: false, editar: false },
    reportes_crc: WRITE,
  },
  AUXILIAR_CONTABLE: {
    dashboard: { ver: true },
    clientes: READ_ONLY,
    procesos: READ_ONLY,
    actividades: WRITE,
    documentos: { ver: true, crear: true, editar: false, eliminar: false },
    finanzas: WRITE,
    usuarios: NO,
    auditoria: { ver: false },
    permisos: { ver: false, editar: false },
    reportes_crc: NO,
  },
  CONTADORA_JUNIOR: {
    dashboard: { ver: true },
    clientes: READ_ONLY,
    procesos: READ_ONLY,
    actividades: WRITE,
    documentos: WRITE,
    finanzas: WRITE,
    usuarios: NO,
    auditoria: { ver: false },
    permisos: { ver: false, editar: false },
    reportes_crc: NO,
  },
  CONTADORA_SENIOR: {
    dashboard: { ver: true },
    clientes: { ver: true, crear: true, editar: true, eliminar: false },
    procesos: READ_ONLY,
    actividades: FULL,
    documentos: FULL,
    finanzas: FULL,
    usuarios: NO,
    auditoria: { ver: true },
    permisos: { ver: false, editar: false },
    reportes_crc: READ_ONLY,
  },
  EJECUTIVO_SENIOR: {
    dashboard: { ver: true },
    clientes: FULL,
    procesos: FULL,
    actividades: FULL,
    documentos: { ver: true, crear: true, editar: false, eliminar: false },
    finanzas: READ_ONLY,
    usuarios: NO,
    auditoria: { ver: false },
    permisos: { ver: false, editar: false },
    reportes_crc: WRITE,
  },
  EJECUTIVO_JUNIOR: {
    dashboard: { ver: true },
    clientes: { ver: true, crear: true, editar: false, eliminar: false },
    procesos: { ver: true, crear: true, editar: false, eliminar: false },
    actividades: WRITE,
    documentos: READ_ONLY,
    finanzas: { ver: true, crear: false, editar: false, eliminar: false },
    usuarios: NO,
    auditoria: { ver: false },
    permisos: { ver: false, editar: false },
    reportes_crc: READ_ONLY,
  },
  CLIENT: {
    dashboard: { ver: true },
    clientes: NO,
    procesos: READ_ONLY,
    actividades: READ_ONLY,
    documentos: READ_ONLY,
    finanzas: { ver: true, crear: false, editar: false, eliminar: false },
    usuarios: NO,
    auditoria: { ver: false },
    permisos: { ver: false, editar: false },
    reportes_crc: READ_ONLY,
  },
};

@Injectable()
export class PermissionsService implements OnModuleInit {
  constructor(
    @InjectRepository(RolePermissionsEntity)
    private readonly repo: Repository<RolePermissionsEntity>,
  ) {}

  async onModuleInit() {
    for (const role of STAFF_ROLES) {
      const exists = await this.repo.findOne({ where: { role } });
      if (!exists) {
        await this.repo.save({ role, permissions: DEFAULTS[role] ?? {} });
      }
    }
  }

  async findAll(): Promise<RolePermissionsEntity[]> {
    return this.repo.find({ order: { role: 'ASC' } });
  }

  async findByRole(role: string): Promise<RolePermissionsEntity | null> {
    return this.repo.findOne({ where: { role } });
  }

  async updateRole(role: string, permissions: RolePermissionsMap): Promise<RolePermissionsEntity> {
    let record = await this.repo.findOne({ where: { role } });
    if (!record) {
      record = this.repo.create({ role, permissions });
    } else {
      record.permissions = permissions;
    }
    return this.repo.save(record);
  }
}
