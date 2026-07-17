import { ConfigService } from '@nestjs/config';
import { getRequiredJwtSecret } from './security';

const validSecret = 'a'.repeat(64);

describe('security config', () => {
  it('accepts strong JWT secrets', () => {
    const config = new ConfigService({ JWT_SECRET: validSecret });

    expect(getRequiredJwtSecret(config)).toBe(validSecret);
  });

  it('rejects short JWT secrets', () => {
    const config = new ConfigService({ JWT_SECRET: 'short' });

    expect(() => getRequiredJwtSecret(config)).toThrow('JWT_SECRET must contain at least 64 characters');
  });

  it('rejects unchanged production placeholder secrets', () => {
    const config = new ConfigService({
      JWT_SECRET: `CHANGE_ME_${'a'.repeat(64)}`,
      NODE_ENV: 'production',
    });

    expect(() => getRequiredJwtSecret(config)).toThrow(
      'JWT_SECRET must be replaced before production startup',
    );
  });
});
