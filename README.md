# ATLAS Enterprise Platform

ERP SaaS empresarial, multiempresa y modular para manufactura, desarrollado por Nuvora Consulting Group con identidad de producto independiente.

## Alcance

- API NestJS con versionado `/api/v1`.
- Frontend Angular con componentes standalone.
- MySQL 8 con migraciones SQL.
- Autenticacion JWT con refresh tokens rotativos.
- Logout, revocacion de sesiones y recuperacion segura de password.
- MFA mediante TOTP.
- Aislamiento estricto por `tenant_id` y header `X-Tenant-ID`.
- Roles y permisos granulares.
- Restriccion por numero de licencias activas.
- CRUD de tenants, empresas, sucursales y usuarios.
- Auditoria de accesos y cambios.
- PM2, Nginx/Plesk y despliegue sin Docker.

## Requisitos

- Node.js LTS compatible (`>=22.12 <27`).
- npm 10 o superior.
- MySQL 8.0.
- Plesk con Node.js y acceso SSH.

## Inicio rapido

```bash
cp .env.example .env
npm install
npm run db:validate
npm run db:init
npm run dev:api
npm run dev:web
```

API: `http://localhost:3000/api/v1`
Web: `http://localhost:4200`
Admin web: `http://localhost:4200/admin`
Health: `http://localhost:3000/api/v1/health`

## Sprint 1 Endpoints

- `POST /api/v1/auth/login`
- `POST /api/v1/auth/refresh`
- `POST /api/v1/auth/logout`
- `POST /api/v1/auth/password/forgot`
- `POST /api/v1/auth/password/reset`
- `POST /api/v1/auth/mfa/setup`
- `POST /api/v1/auth/mfa/enable`
- `POST /api/v1/auth/mfa/disable`
- CRUD `/api/v1/tenants`
- CRUD `/api/v1/companies`
- CRUD `/api/v1/branches`
- CRUD `/api/v1/users`
- `GET /api/v1/licensing/usage`
- `GET /api/v1/audit`

Los endpoints protegidos requieren `Authorization: Bearer <token>` y `X-Tenant-ID`. El backend rechaza solicitudes donde el tenant del header no coincide con el tenant del JWT.

## Pruebas

```bash
npm test
npm run lint
npm --workspace @atlas/api run test:cov
```

## Seguridad

No use secretos de ejemplo en produccion. `JWT_SECRET` debe tener al menos 64 caracteres y no puede conservar el placeholder `CHANGE_ME` en produccion.

Para ejecutar `npm run seed`, defina `SEED_ADMIN_PASSWORD` localmente. No se debe commitear ni imprimir la contrasena seed.
