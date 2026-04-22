import { SetMetadata } from '@nestjs/common';

export const PERMISSION_KEY = 'permission';

/**
 * Marca un endpoint para que se verifique contra la tabla role_permissions.
 * Uso: @RequirePermission('clientes', 'crear')
 * El RolesGuard puede seguir aplicando para compatibilidad; el PermissionsGuard
 * hace la verificación fina basada en los switches del panel /admin/permissions.
 * SUPER_ADMIN bypasea automáticamente.
 */
export const RequirePermission = (module: string, action: string) =>
  SetMetadata(PERMISSION_KEY, { module, action });
