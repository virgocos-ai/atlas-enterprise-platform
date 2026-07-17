import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { TenantGuard } from './tenant.guard';

const tenantId = '11111111-1111-4111-8111-111111111111';
const otherTenantId = '22222222-2222-4222-8222-222222222222';

const createContext = (header: string | undefined, userTenantId = tenantId) =>
  ({
    getHandler: () => ({}),
    getClass: () => ({}),
    switchToHttp: () => ({
      getRequest: () => ({
        header: (name: string) => (name === 'X-Tenant-ID' ? header : undefined),
        user: { tenantId: userTenantId },
      }),
    }),
  }) as any;

describe('TenantGuard', () => {
  it('allows requests when the tenant header matches the JWT tenant', () => {
    const guard = new TenantGuard(new Reflector());

    expect(guard.canActivate(createContext(tenantId))).toBe(true);
  });

  it('rejects invalid tenant headers', () => {
    const guard = new TenantGuard(new Reflector());

    expect(() => guard.canActivate(createContext('invalid'))).toThrow(BadRequestException);
  });

  it('rejects cross-tenant requests', () => {
    const guard = new TenantGuard(new Reflector());

    expect(() => guard.canActivate(createContext(otherTenantId))).toThrow(ForbiddenException);
  });
});
