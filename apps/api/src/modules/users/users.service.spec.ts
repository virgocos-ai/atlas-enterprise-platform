import { NotFoundException } from '@nestjs/common';
import { UsersService } from './users.service';

describe('UsersService', () => {
  const repo: any = {
    find: jest.fn().mockResolvedValue([]),
    create: jest.fn((v) => v),
    save: jest.fn((v) => Promise.resolve(v)),
    createQueryBuilder: jest.fn(),
  };
  const licensing: any = { assertUserCapacity: jest.fn().mockResolvedValue(undefined) };
  const service = new UsersService(repo, licensing);

  beforeEach(() => jest.clearAllMocks());

  it('lists tenant scoped users', async () => {
    await service.list('tenant-a');

    expect(repo.find).toHaveBeenCalledWith(expect.objectContaining({ where: { tenantId: 'tenant-a' } }));
  });

  it('checks license capacity before creating active users', async () => {
    await service.create('tenant-a', { email: 'A@EXAMPLE.COM', fullName: 'A User', password: 'Password12345', roles: ['USER'] });

    expect(licensing.assertUserCapacity).toHaveBeenCalledWith('tenant-a');
    expect(repo.save).toHaveBeenCalledWith(expect.objectContaining({ email: 'a@example.com', status: 'ACTIVE' }));
  });

  it('throws when updating a missing user', async () => {
    repo.createQueryBuilder.mockReturnValue({ addSelect: jest.fn().mockReturnThis(), where: jest.fn().mockReturnThis(), getOne: jest.fn().mockResolvedValue(null) });

    await expect(service.update('tenant-a', 'missing', { fullName: 'Nope' })).rejects.toThrow(NotFoundException);
  });

  it('checks license capacity when reactivating users', async () => {
    repo.createQueryBuilder.mockReturnValue({ addSelect: jest.fn().mockReturnThis(), where: jest.fn().mockReturnThis(), getOne: jest.fn().mockResolvedValue({ id: 'u1', tenantId: 'tenant-a', status: 'INACTIVE' }) });

    await service.update('tenant-a', 'u1', { status: 'ACTIVE' });

    expect(licensing.assertUserCapacity).toHaveBeenCalledWith('tenant-a');
  });
});
