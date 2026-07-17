# Architecture

ATLAS Enterprise Platform is a modular monolith:

- Frontend: Angular standalone components.
- Backend: NestJS REST API.
- Database: MySQL 8.
- Runtime: Node.js LTS.
- Production target: Linux, Plesk, Nginx and PM2.
- Deployment constraint: no Docker.

## Backend Modules

- `auth`: login, refresh sessions, logout, password reset and MFA.
- `tenancy`: tenants, companies and branches.
- `users`: tenant-scoped users and activation rules.
- `licensing`: active user capacity per tenant.
- `audit`: audit event listing and write service.
- `manufacturing`: initial product, machine and mold catalogs.
- `health`: public health endpoint.

## Tenant Isolation

Protected requests require both:

- `Authorization: Bearer <access token>`
- `X-Tenant-ID: <uuid>`

The API rejects any request where `X-Tenant-ID` does not match the `tenantId` claim from the authenticated JWT. Business services also scope queries by `tenantId`.

## Database

Migrations live in `database/migrations`. TypeORM `synchronize` is disabled. New schema changes must be added as explicit SQL migrations.
