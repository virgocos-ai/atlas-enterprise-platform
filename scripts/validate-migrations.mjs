import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = fileURLToPath(new URL('../database/migrations', import.meta.url));
const files = readdirSync(dir).filter((file) => file.endsWith('.sql')).sort();
const tenantScopedTables = new Set([
  'companies',
  'branches',
  'users',
  'licenses',
  'audit_events',
  'products',
  'machines',
  'molds',
  'user_sessions',
  'password_reset_tokens',
]);

const errors = [];

for (const file of files) {
  const sql = readFileSync(join(dir, file), 'utf8');
  if (!sql.trim()) errors.push(`${file}: empty migration`);
  if (!sql.trim().endsWith(';')) errors.push(`${file}: migration must end with semicolon`);
  if (/\bDROP\s+(TABLE|DATABASE)\b/i.test(sql)) errors.push(`${file}: destructive DROP statement is not allowed`);

  for (const table of tenantScopedTables) {
    const match = sql.match(new RegExp(`CREATE\\s+TABLE\\s+IF\\s+NOT\\s+EXISTS\\s+${table}\\s*\\(([^;]+)\\)\\s*ENGINE`, 'i'));
    if (match && !/\btenant_id\b/i.test(match[1])) {
      errors.push(`${file}: table ${table} must include tenant_id`);
    }
  }
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}

console.log(`Validated ${files.length} migration file(s): ${files.join(', ')}`);
