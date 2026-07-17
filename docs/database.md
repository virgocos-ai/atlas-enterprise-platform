# Database

ATLAS uses MySQL 8 with explicit SQL migrations.

## Migrations

- `001_initial_schema.sql`: base tenants, companies, branches, users, licenses, audit and manufacturing catalogs.
- `002_sprint1_security_admin.sql`: user permissions, MFA fields, user sessions and password reset tokens.

## Commands

```bash
npm run db:validate
npm run db:init
```

`db:validate` is a static validator for migration files. It does not replace running the migrations against MySQL 8.

## Tenant Rules

Every business table must include `tenant_id`, except global tenant registry tables such as `tenants`.

Queries, updates and deletes must include tenant scope in the backend service layer.
