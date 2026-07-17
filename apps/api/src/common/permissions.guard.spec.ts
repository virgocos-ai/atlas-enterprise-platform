import { ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Permissions } from './permissions';
import { PERMISSIONS_KEY } from './permissions.decorator';
import { PermissionsGuard } from './permissions.guard';

const context = (user: any) => ({
  getHandler: () => ({}),
  getClass: () => ({}),
  switchToHttp: () => ({ getRequest: () => ({ user }) }),
}) as any;

describe('PermissionsGuard', () => {
  it('allows users with role-derived permissions', () => {
    const reflector = { getAllAndOverride: jest.fn().mockReturnValue([Permissions.UsersWrite]) } as unknown as Reflector;
    const guard = new PermissionsGuard(reflector);

    expect(guard.canActivate(context({ roles: ['TENANT_ADMIN'] }))).toBe(true);
  });

  it('allows explicit granular permissions', () => {
    const reflector = { getAllAndOverride: jest.fn().mockReturnValue([Permissions.AuditRead]) } as unknown as Reflector;
    const guard = new PermissionsGuard(reflector);

    expect(guard.canActivate(context({ permissions: [Permissions.AuditRead] }))).toBe(true);
  });

  it('rejects missing permissions', () => {
    const reflector = { getAllAndOverride: jest.fn().mockReturnValue([Permissions.TenantsWrite]) } as unknown as Reflector;
    const guard = new PermissionsGuard(reflector);

    expect(() => guard.canActivate(context({ roles: ['USER'] }))).toThrow(ForbiddenException);
  });
});
