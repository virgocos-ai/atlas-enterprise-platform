import { NotFoundException } from '@nestjs/common';
import { TenancyService } from './tenancy.service';

const repository = () => ({
  find: jest.fn().mockResolvedValue([]),
  findOneBy: jest.fn(),
  create: jest.fn((v) => v),
  save: jest.fn((v) => Promise.resolve(v)),
});

describe('TenancyService', () => {
  it('creates tenants as active by default', async () => {
    const tenants = repository();
    const service = new TenancyService(tenants as any, repository() as any, repository() as any);

    await service.createTenant({ code: 'ACME', name: 'Acme' });

    expect(tenants.save).toHaveBeenCalledWith(expect.objectContaining({ status: 'ACTIVE' }));
  });

  it('updates only companies in the current tenant', async () => {
    const companies = repository();
    companies.findOneBy.mockResolvedValue({ id: 'c1', tenantId: 't1', name: 'Old' });
    const service = new TenancyService(repository() as any, companies as any, repository() as any);

    await service.updateCompany('t1', 'c1', { name: 'New' });

    expect(companies.findOneBy).toHaveBeenCalledWith({ tenantId: 't1', id: 'c1' });
    expect(companies.save).toHaveBeenCalledWith(expect.objectContaining({ name: 'New' }));
  });

  it('throws for missing tenant scoped branches', async () => {
    const branches = repository();
    branches.findOneBy.mockResolvedValue(null);
    const service = new TenancyService(repository() as any, repository() as any, branches as any);

    await expect(service.updateBranch('t1', 'b1', { name: 'Branch' })).rejects.toThrow(NotFoundException);
  });

  it('soft deletes tenants by suspending them', async () => {
    const tenants = repository();
    tenants.findOneBy.mockResolvedValue({ id: 't1', status: 'ACTIVE' });
    const service = new TenancyService(tenants as any, repository() as any, repository() as any);

    await expect(service.deleteTenant('t1')).resolves.toMatchObject({ deleted: true });
    expect(tenants.save).toHaveBeenCalledWith(expect.objectContaining({ status: 'SUSPENDED' }));
  });

  it('creates branches scoped to the tenant', async () => {
    const branches = repository();
    const service = new TenancyService(repository() as any, repository() as any, branches as any);

    await service.createBranch('t1', { companyId: '11111111-1111-4111-8111-111111111111', code: 'HQ', name: 'HQ' });

    expect(branches.save).toHaveBeenCalledWith(expect.objectContaining({ tenantId: 't1', status: 'ACTIVE' }));
  });

  it('soft deletes companies inside tenant scope', async () => {
    const companies = repository();
    companies.findOneBy.mockResolvedValue({ id: 'c1', tenantId: 't1', status: 'ACTIVE' });
    const service = new TenancyService(repository() as any, companies as any, repository() as any);

    await expect(service.deleteCompany('t1', 'c1')).resolves.toMatchObject({ deleted: true });
    expect(companies.save).toHaveBeenCalledWith(expect.objectContaining({ status: 'INACTIVE' }));
  });
});
