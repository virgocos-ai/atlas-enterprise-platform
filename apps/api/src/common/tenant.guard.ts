import {
  BadRequestException,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { validate as isUuid } from 'uuid';
import { IS_PUBLIC_KEY } from './public.decorator';
import { tenantStorage } from './tenant-context';

@Injectable()
export class TenantGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(ctx: ExecutionContext): boolean {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      ctx.getHandler(),
      ctx.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    const request = ctx.switchToHttp().getRequest();
    const tenantId = String(request.header('X-Tenant-ID') ?? '');

    if (!tenantId || !isUuid(tenantId)) {
      throw new BadRequestException('A valid X-Tenant-ID header is required');
    }

    if (request.user?.tenantId !== tenantId) {
      throw new ForbiddenException('Tenant header does not match authenticated tenant');
    }

    tenantStorage.enterWith({ tenantId, userId: request.user?.id });
    return true;
  }
}
