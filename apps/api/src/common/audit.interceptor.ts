import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Observable, tap } from 'rxjs';
import { Repository } from 'typeorm';
import { AuditEvent } from '../entities/audit.entity';

@Injectable()
export class AuditInterceptor implements NestInterceptor {
  constructor(@InjectRepository(AuditEvent) private readonly audits: Repository<AuditEvent>) {}

  intercept(ctx: ExecutionContext, next: CallHandler): Observable<unknown> {
    const req = ctx.switchToHttp().getRequest();
    const method = req.method;
    if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) return next.handle();

    return next.handle().pipe(
      tap(() => {
        const tenantId = req.user?.tenantId ?? req.header('X-Tenant-ID');
        if (!tenantId) return;
        void this.audits.save(
          this.audits.create({
            tenantId,
            userId: req.user?.id,
            action: `${method} ${req.route?.path ?? req.url}`.slice(0, 80),
            entityType: req.baseUrl?.split('/').pop() ?? 'http',
            entityId: req.params?.id,
            payload: { body: req.body, params: req.params },
            ipAddress: req.ip,
          }),
        );
      }),
    );
  }
}
