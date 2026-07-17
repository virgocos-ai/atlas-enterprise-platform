import { ConfigService } from '@nestjs/config';

const required = ['JWT_SECRET', 'DB_HOST', 'DB_USERNAME', 'DB_PASSWORD', 'DB_DATABASE'];

export const validateRuntimeConfig = (config: ConfigService): void => {
  const missing = required.filter((key) => !config.get<string>(key));
  if (missing.length) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }

  const origins = (config.get<string>('CORS_ORIGINS') ?? '').split(',').filter(Boolean);
  if (config.get<string>('NODE_ENV') === 'production' && origins.length === 0) {
    throw new Error('CORS_ORIGINS must be explicit in production');
  }

  const bcryptRounds = Number(config.get('BCRYPT_ROUNDS') ?? 12);
  if (!Number.isInteger(bcryptRounds) || bcryptRounds < 10) {
    throw new Error('BCRYPT_ROUNDS must be an integer >= 10');
  }
};
