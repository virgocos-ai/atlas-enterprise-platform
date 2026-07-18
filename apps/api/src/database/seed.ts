import 'reflect-metadata';
import { randomUUID } from 'crypto';
import * as bcrypt from 'bcrypt';
import { DataSource } from 'typeorm';
import { Branch } from '../entities/branch.entity';
import { Company } from '../entities/company.entity';
import { License } from '../entities/license.entity';
import { Tenant } from '../entities/tenant.entity';
import { User } from '../entities/user.entity';

const requiredEnv = (name: string): string => {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is required`);
  return value;
};

async function run(): Promise<void> {
  const seedPassword = requiredEnv('SEED_ADMIN_PASSWORD');
  if (seedPassword.length < 12) throw new Error('SEED_ADMIN_PASSWORD must contain at least 12 characters');

  const ds = new DataSource({
    type: 'mysql',
    host: process.env.DB_HOST ?? '127.0.0.1',
    port: Number(process.env.DB_PORT ?? 3306),
    username: requiredEnv('DB_USERNAME'),
    password: requiredEnv('DB_PASSWORD'),
    database: requiredEnv('DB_DATABASE'),
    entities: [Tenant, Company, Branch, User, License],
  });

  await ds.initialize();
  const tenantId = randomUUID();
  await ds.getRepository(Tenant).save({ id: tenantId, code: 'DEMO', name: 'Empresa Demo ATLAS', status: 'ACTIVE' });
  const company = await ds.getRepository(Company).save({
    tenantId,
    name: 'Plasticos Demo, S.A. de C.V.',
    taxId: 'XAXX010101000',
    country: 'MEX',
    status: 'ACTIVE',
  });
  await ds.getRepository(Branch).save({ tenantId, companyId: company.id, code: 'MATRIZ', name: 'Planta Matriz', status: 'ACTIVE' });
  await ds.getRepository(License).save({
    tenantId,
    plan: 'ENTERPRISE_DEMO',
    maxActiveUsers: 20,
    modules: ['CORE', 'INVENTORY', 'MANUFACTURING', 'QUALITY'],
    status: 'ACTIVE',
    validUntil: new Date(Date.now() + 90 * 86400000),
  });
  await ds.getRepository(User).save({
    tenantId,
    email: 'admin@atlas.local',
    fullName: 'Administrador Demo',
    passwordHash: await bcrypt.hash(seedPassword, 12),
    roles: ['TENANT_ADMIN'],
    status: 'ACTIVE',
  });
  console.log({ tenantId, email: 'admin@atlas.local' });
  await ds.destroy();
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
