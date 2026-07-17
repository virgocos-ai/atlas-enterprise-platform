import { ConflictException, HttpException } from '@nestjs/common';
import { LicensingService } from './licensing.service';

const repo = (methods: Record<string, jest.Mock>) => methods as any;

describe('LicensingService', () => {
  it('returns usage with available licenses', async () => {
    const service = new LicensingService(
      repo({ findOneBy: jest.fn().mockResolvedValue({ tenantId: 't', plan: 'PRO', status: 'ACTIVE', validUntil: new Date(Date.now() + 10000), modules: ['core'], maxActiveUsers: 3 }) }),
      repo({ countBy: jest.fn().mockResolvedValue(1) }),
    );

    await expect(service.usage('t')).resolves.toMatchObject({ users: { active: 1, limit: 3, available: 2 } });
  });

  it('rejects missing licenses with payment required', async () => {
    const service = new LicensingService(repo({ findOneBy: jest.fn().mockResolvedValue(null) }), repo({ countBy: jest.fn() }));

    await expect(service.get('t')).rejects.toThrow(HttpException);
  });

  it('enforces active user capacity', async () => {
    const audit = { write: jest.fn().mockResolvedValue(undefined) };
    const service = new LicensingService(
      repo({ findOneBy: jest.fn().mockResolvedValue({ id: 'l1', status: 'ACTIVE', validUntil: new Date(Date.now() + 10000), maxActiveUsers: 1 }) }),
      repo({ countBy: jest.fn().mockResolvedValue(1) }),
      audit as any,
    );

    await expect(service.assertUserCapacity('t')).rejects.toThrow(ConflictException);
    expect(audit.write).toHaveBeenCalledWith(expect.objectContaining({ action: 'LICENSE_LIMIT_REACHED' }));
  });
});
