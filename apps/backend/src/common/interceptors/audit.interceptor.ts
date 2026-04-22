import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import { Request } from 'express';
import { AuditLogsService } from '../../modules/audit-logs/audit-logs.service';

// Mapea método HTTP → acción
const METHOD_ACTION: Record<string, string> = {
  POST: 'CREATE',
  PUT: 'UPDATE',
  PATCH: 'UPDATE',
  DELETE: 'DELETE',
};

// Mapea segmento de URL → nombre de entidad
function entityTypeFromUrl(url: string): string {
  const segments = url.replace(/^\/api\//, '').split('/');
  const map: Record<string, string> = {
    clients: 'clients',
    processes: 'processes',
    activities: 'activities',
    documents: 'documents',
    users: 'users',
    auth: 'auth',
    'audit-logs': 'audit-logs',
  };
  return map[segments[0]] ?? segments[0] ?? 'unknown';
}

@Injectable()
export class AuditInterceptor implements NestInterceptor {
  constructor(private readonly auditService: AuditLogsService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const req: Request & { user?: any } = context.switchToHttp().getRequest();
    const method = req.method;
    const action = METHOD_ACTION[method];

    // Solo interceptar mutaciones
    if (!action) return next.handle();

    // No auditar el propio endpoint de logs ni health
    const url: string = req.url || '';
    if (url.includes('audit-logs')) return next.handle();

    return next.handle().pipe(
      tap((responseData) => {
        const user = req.user;
        const entityType = entityTypeFromUrl(url);
        const entityId = responseData?.id ?? req.params?.id ?? null;
        const entityName = responseData?.fullName ?? responseData?.name ?? responseData?.email ?? null;
        const ip = (req.headers['x-forwarded-for'] as string)?.split(',')[0] ?? req.socket?.remoteAddress ?? null;

        this.auditService.log({
          userId: user?.id ?? undefined,
          userEmail: user?.email ?? undefined,
          userName: user?.email ?? undefined,
          action,
          entityType,
          entityId: entityId ? String(entityId) : undefined,
          entityName: entityName ? String(entityName) : undefined,
          ipAddress: ip ?? undefined,
          status: 'SUCCESS',
        });
      }),
    );
  }
}
