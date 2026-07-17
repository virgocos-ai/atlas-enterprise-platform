export const Permissions = {
  TenantsRead: 'tenants:read',
  TenantsWrite: 'tenants:write',
  CompaniesRead: 'companies:read',
  CompaniesWrite: 'companies:write',
  BranchesRead: 'branches:read',
  BranchesWrite: 'branches:write',
  UsersRead: 'users:read',
  UsersWrite: 'users:write',
  LicensesRead: 'licenses:read',
  AuditRead: 'audit:read',
} as const;

export const RolePermissions: Record<string, string[]> = {
  SUPER_ADMIN: Object.values(Permissions),
  TENANT_ADMIN: [
    Permissions.CompaniesRead,
    Permissions.CompaniesWrite,
    Permissions.BranchesRead,
    Permissions.BranchesWrite,
    Permissions.UsersRead,
    Permissions.UsersWrite,
    Permissions.LicensesRead,
    Permissions.AuditRead,
  ],
  AUDITOR: [Permissions.AuditRead],
  USER: [Permissions.CompaniesRead, Permissions.BranchesRead],
};

export const userPermissions = (user: { roles?: string[]; permissions?: string[] }): string[] =>
  Array.from(new Set([...(user.permissions ?? []), ...(user.roles ?? []).flatMap((r) => RolePermissions[r] ?? [])]));
