import { UnauthorizedException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { AuthService } from './auth.service';

const user = {
  id: 'u1',
  tenantId: '11111111-1111-4111-8111-111111111111',
  email: 'admin@atlas.local',
  fullName: 'Admin',
  roles: ['TENANT_ADMIN'],
  permissions: [],
  status: 'ACTIVE',
  passwordHash: '',
  mfaEnabled: false,
};

const createService = async () => {
  user.passwordHash = await bcrypt.hash('Password12345', 4);
  const users: any = {
    createQueryBuilder: jest.fn().mockReturnValue({
      addSelect: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      getOne: jest.fn().mockResolvedValue({ ...user }),
    }),
    save: jest.fn().mockImplementation((v) => Promise.resolve(v)),
    findOneBy: jest.fn().mockResolvedValue({ ...user }),
  };
  const sessions: any = {
    create: jest.fn((v) => ({ id: 's2', ...v })),
    save: jest.fn().mockImplementation((v) => Promise.resolve(Array.isArray(v) ? v : { id: v.id ?? 's1', ...v })),
    findOneBy: jest.fn(),
    find: jest.fn().mockResolvedValue([{ id: 's1', tenantId: user.tenantId, userId: user.id }]),
  };
  const resets: any = { create: jest.fn((v) => v), save: jest.fn((v) => Promise.resolve(v)), findOneBy: jest.fn() };
  const jwt: any = { signAsync: jest.fn().mockResolvedValue('access') };
  const config: any = { get: jest.fn().mockReturnValue('test') };
  return { service: new AuthService(users, sessions, resets, jwt, config), users, sessions, resets };
};

describe('AuthService', () => {
  it('issues access and refresh tokens on valid login', async () => {
    const { service } = await createService();

    await expect(service.login({ tenantId: user.tenantId, email: user.email, password: 'Password12345' })).resolves.toMatchObject({ accessToken: 'access', refreshToken: expect.any(String) });
  });

  it('rejects invalid passwords', async () => {
    const { service } = await createService();

    await expect(service.login({ tenantId: user.tenantId, email: user.email, password: 'bad-password' })).rejects.toThrow(UnauthorizedException);
  });

  it('revokes sessions on logout', async () => {
    const { service } = await createService();

    await expect(service.logout(user.id, user.tenantId)).resolves.toEqual({ revoked: 1 });
  });

  it('rotates refresh tokens and revokes the previous session', async () => {
    const { service, sessions } = await createService();
    sessions.findOneBy.mockResolvedValue({ id: 's1', tenantId: user.tenantId, userId: user.id, expiresAt: new Date(Date.now() + 10000), revokedAt: null });

    const result = await service.refresh('refresh-token-value-that-is-long-enough');

    expect(result.refreshToken).toEqual(expect.any(String));
    expect(sessions.save).toHaveBeenCalledWith(expect.objectContaining({ id: 's1', revokedAt: expect.any(Date), replacedBySessionId: 's2' }));
  });

  it('rejects expired refresh tokens', async () => {
    const { service, sessions } = await createService();
    sessions.findOneBy.mockResolvedValue({ expiresAt: new Date(Date.now() - 1000), revokedAt: null });

    await expect(service.refresh('expired-refresh-token-that-is-long-enough')).rejects.toThrow(UnauthorizedException);
  });

  it('creates password reset tokens without revealing user existence', async () => {
    const { service, resets } = await createService();

    await expect(service.requestPasswordReset(user.tenantId, user.email)).resolves.toMatchObject({ accepted: true, resetToken: expect.any(String) });
    expect(resets.save).toHaveBeenCalled();
  });

  it('changes password and revokes sessions on valid reset', async () => {
    const { service, resets } = await createService();
    resets.findOneBy.mockResolvedValue({ tenantId: user.tenantId, userId: user.id, expiresAt: new Date(Date.now() + 10000), usedAt: null });

    await expect(service.completePasswordReset('reset-token-that-is-long-enough', 'NewPassword12345')).resolves.toEqual({ changed: true });
  });

  it('rejects invalid reset tokens', async () => {
    const { service, resets } = await createService();
    resets.findOneBy.mockResolvedValue(null);

    await expect(service.completePasswordReset('bad-reset-token-that-is-long-enough', 'NewPassword12345')).rejects.toThrow(UnauthorizedException);
  });
});
