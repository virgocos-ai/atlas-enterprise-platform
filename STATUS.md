# ATLAS Enterprise Platform Status

Fecha de revision: 2026-07-17
Rama: feature/core-stabilization

## Que funciona

- Dependencias instaladas con `npm install`.
- Build completo exitoso con `npm run build`.
- Pruebas backend exitosas con `npm test`: 7 suites, 30 tests.
- Cobertura backend con `npm --workspace @atlas/api run test:cov`:
  - Statements: 85.62%.
  - Lines: 86.61%.
- JWT, refresh tokens rotativos, logout y revocacion de sesiones.
- Recuperacion segura de password con token hash, expiracion y revocacion de sesiones.
- MFA TOTP con setup, enable y disable.
- Aislamiento multiempresa por `tenant_id`, validando `X-Tenant-ID` contra el JWT.
- CRUD de tenants, empresas, sucursales y usuarios.
- Roles y permisos granulares mediante guard global.
- Restriccion de licencias activas al crear o reactivar usuarios.
- Auditoria automatica de operaciones mutantes.
- Migraciones MySQL `001_initial_schema.sql` y `002_sprint1_security_admin.sql`.
- Pantalla Angular `/admin` para administrar usuarios, empresas, sucursales, tenants, seguridad y auditoria.
- Produccion conserva PM2/Plesk y no usa Docker.

## Que esta incompleto

- No se pudo ejecutar la migracion contra MySQL local porque el cliente `mysql` no esta instalado en esta maquina.
- Falta prueba e2e contra MySQL 8 real.
- Las pantallas Angular son funcionales para administracion base, pero aun no tienen paginacion, busqueda avanzada ni edicion inline completa.
- `npm audit` mantiene 5 vulnerabilidades moderadas dev-only en cadena Angular dev-server sin fix automatico.

## Correcciones y cambios Sprint 1

- Agregadas entidades `UserSession` y `PasswordResetToken`.
- Agregadas columnas `permissions`, `mfa_enabled` y `mfa_secret` en `users`.
- Agregados endpoints `/auth/refresh`, `/auth/logout`, `/auth/password/forgot`, `/auth/password/reset`, `/auth/mfa/setup`, `/auth/mfa/enable` y `/auth/mfa/disable`.
- Agregados endpoints CRUD `/tenants`, `/companies`, `/branches` y `/users`.
- Agregado `PermissionsGuard` global con permisos derivados de roles y permisos explicitos.
- Agregado filtro uniforme de errores HTTP.
- Agregada auditoria automatica para POST, PUT, PATCH y DELETE.
- Agregadas pruebas unitarias para guards, seguridad JWT, auth, licencias, tenancy y usuarios.
- Actualizado `db:init` para aplicar migraciones 001 y 002.

## Resultados de verificacion

- `npm install`: exitoso; mantiene 5 vulnerabilidades moderadas sin fix automatico.
- `npm run build`: exitoso.
- `npm test`: exitoso.
- `npm --workspace @atlas/api run test:cov`: exitoso, statements 85.62%, lines 86.61%.
- `npm audit --audit-level=moderate`: falla por vulnerabilidades moderadas sin `fixAvailable`.
- `mysql --version`: no disponible en esta maquina; no se ejecuto migracion contra servidor real.

## Proximos pasos recomendados

- Instalar MySQL client/server 8 en CI o staging y ejecutar `npm run db:init`.
- Agregar pruebas e2e de login, refresh rotation, logout, tenant mismatch, MFA y limite de licencias contra MySQL real.
- Agregar paginacion y filtros a tablas administrativas.
- Incorporar una herramienta formal de migraciones para cambios posteriores.
- Revisar actualizacion de Angular cuando exista version compatible con el Node LTS objetivo del servidor y con audit limpio.
