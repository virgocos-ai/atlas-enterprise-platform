import { ConfigService } from '@nestjs/config';

export const getRequiredJwtSecret = (config: ConfigService): string => {
  const secret = config.getOrThrow<string>('JWT_SECRET');
  const isProduction = config.get<string>('NODE_ENV') === 'production';

  if (secret.length < 64) {
    throw new Error('JWT_SECRET must contain at least 64 characters');
  }

  if (isProduction && secret.startsWith('CHANGE_ME')) {
    throw new Error('JWT_SECRET must be replaced before production startup');
  }

  return secret;
};
