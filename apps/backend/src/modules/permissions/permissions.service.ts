import { Injectable, OnModuleInit, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RolePermissionsEntity } from './permissions.entity';

export type ModulePermissions = Record<string, boolean>;
export type RolePermissionsMap = Record<string, ModulePermissions>;

const STAFF_ROLES = [
  'GERENTE', 'SUBGERENTE', 'COORDINADORA_MINTIC', 'AUXILIAR_MINTIC',
  'AUXILIAR_CONTABLE', 'CONTADORA_JUNIOR', 'CONTADORA_SENIOR',
  'COORDINADOR_JURIDICO', 'AUXILIAR_JURIDICO',
  'COORDINADOR_SST', 'AUXILIAR_SST',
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
    // Área Jurídica
    contratos: FULL,
    candidatos: FULL,
    terceros: FULL,
    asesorias: FULL,
    acompanamientos: FULL,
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
  COORDINADOR_JURIDICO: {
    dashboard: { ver: true },
    clientes: { ver: true, crear: true, editar: true, eliminar: false },
    procesos: FULL,
    actividades: FULL,
    documentos: FULL,
    finanzas: READ_ONLY,
    usuarios: NO,
    auditoria: { ver: true },
    permisos: { ver: false, editar: false },
    reportes_crc: NO,
    // Área Jurídica
    contratos: FULL,
    candidatos: FULL,
    terceros: FULL,
    asesorias: FULL,
    acompanamientos: FULL,
  },
  AUXILIAR_JURIDICO: {
    dashboard: { ver: true },
    clientes: READ_ONLY,
    procesos: READ_ONLY,
    actividades: WRITE,
    documentos: { ver: true, crear: true, editar: false, eliminar: false },
    finanzas: NO,
    usuarios: NO,
    auditoria: { ver: false },
    permisos: { ver: false, editar: false },
    reportes_crc: NO,
    // Área Jurídica
    contratos: WRITE,
    candidatos: WRITE,
    terceros: WRITE,
    asesorias: WRITE,
    acompanamientos: WRITE,
  },
  COORDINADOR_SST: {
    dashboard: { ver: true },
    clientes: { ver: true, crear: true, editar: true, eliminar: false },
    procesos: FULL,
    actividades: FULL,
    documentos: FULL,
    finanzas: READ_ONLY,
    usuarios: NO,
    auditoria: { ver: true },
    permisos: { ver: false, editar: false },
    reportes_crc: NO,
    // Área SST
    contratos: FULL,
    candidatos: FULL,
    terceros: FULL,
    asesorias: FULL,
    acompanamientos: FULL,
  },
  AUXILIAR_SST: {
    dashboard: { ver: true },
    clientes: READ_ONLY,
    procesos: READ_ONLY,
    actividades: WRITE,
    documentos: { ver: true, crear: true, editar: false, eliminar: false },
    finanzas: NO,
    usuarios: NO,
    auditoria: { ver: false },
    permisos: { ver: false, editar: false },
    reportes_crc: NO,
    // Área SST
    contratos: WRITE,
    candidatos: WRITE,
    terceros: WRITE,
    asesorias: WRITE,
    acompanamientos: WRITE,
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
      const defaults = DEFAULTS[role] ?? {};
      const existing = await this.repo.findOne({ where: { role } });
      if (!existing) {
        await this.repo.save({ role, permissions: defaults });
        continue;
      }
      // Auto-heal: añadir módulos/acciones faltantes desde defaults sin pisar lo que el admin ya configuró
      const merged: RolePermissionsMap = { ...(existing.permissions || {}) };
      let mutated = false;
      for (const [mod, actions] of Object.entries(defaults)) {
        if (!merged[mod]) {
          merged[mod] = { ...actions };
          mutated = true;
          continue;
        }
        for (const [action, value] of Object.entries(actions)) {
          if (!(action in merged[mod])) {
            merged[mod][action] = value;
            mutated = true;
          }
        }
      }
      if (mutated) {
        await this.repo.update(existing.id, { permissions: merged });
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

  async resetToDefaults(role: string): Promise<RolePermissionsEntity> {
    const defaults = DEFAULTS[role];
    if (!defaults) {
      throw new BadRequestException(`No hay valores por defecto para el rol ${role}`);
    }
    return this.updateRole(role, defaults);
  }
}
