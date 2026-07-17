# ATLAS Enterprise Platform Status

Fecha de revision: 2026-07-17
Rama: feature/core-stabilization

## Estructura actual

- `apps/api`: API NestJS modular.
- `apps/web`: frontend Angular.
- `database/migrations`: migraciones SQL MySQL.
- `deployment`: PM2, Nginx/Plesk y script de despliegue.
- `docs`: arquitectura, seguridad, base de datos, licenciamiento y despliegue.
- `openapi`: especificacion OpenAPI inicial estatica.

## Tecnologias y versiones

- Angular 21.2.x.
- NestJS 11.x.
- TypeScript 5.9.x.
- MySQL 8.
- Node.js LTS `>=22.12 <27`.
- PM2/Plesk/Nginx para produccion.
- Sin Docker.

## Funcionalidades operativas

- Build backend y frontend.
- Lint backend con ESLint 9 y validacion frontend via build Angular.
- Pruebas unitarias backend.
- Cobertura backend sobre 80% en statements y lines.
- JWT, refresh tokens rotativos, logout y revocacion.
- Recuperacion segura de password.
- MFA TOTP.
- CRUD de tenants, empresas, sucursales y usuarios.
- Aislamiento por tenant validando `X-Tenant-ID` contra JWT.
- Permisos granulares.
- Restriccion de licencias activas al crear/reactivar usuarios.
- Auditoria de operaciones mutantes y de intentos `LICENSE_LIMIT_REACHED`.
- Validacion estatica de migraciones con `npm run db:validate`.
- Rate limiting global.
- Validacion de variables de entorno requeridas.

## Funcionalidades parciales

- Swagger se genera en `/docs`, pero no pudo verificarse en navegador porque no hay MySQL local para arrancar la API.
- Health check existe y es publico, pero no pudo verificarse en runtime por falta de MySQL local.
- Login compila y tiene pruebas unitarias; no pudo probarse end-to-end por falta de MySQL local y datos seed aplicados.
- Pantallas Angular administrativas son funcionales base, sin paginacion ni filtros avanzados.

## Funcionalidades simuladas o placeholder

- `requestPasswordReset` devuelve el token en desarrollo para pruebas; en produccion lo oculta. Falta integracion real de email.
- `openapi/atlas-core-v1.yaml` es una especificacion inicial estatica y puede no reflejar todos los endpoints Sprint 1.
- `deployment/deploy.sh` asume shell Linux/Plesk; no es portable a PowerShell.

## Errores encontrados

- `npm run lint` fallaba porque ESLint 9 no tenia `eslint.config.*`.
- El workspace web no tenia target `ng lint`; se ajusto el script para validar Angular con build.
- No hay cliente `mysql` instalado en esta maquina.
- Arranque API falla sin MySQL con `ECONNREFUSED 127.0.0.1:3306`.
- Migracion 002 no era idempotente para columnas ya aplicadas.
- Faltaba rate limiting efectivo.
- Faltaba validacion central de variables de entorno.
- El exceso de licencias devolvia `LICENSE_LIMIT_REACHED`, pero no registraba evento especifico en auditoria.

## Correcciones aplicadas

- Agregado `apps/api/eslint.config.mjs`.
- Agregado `npm run db:validate` con `scripts/validate-migrations.mjs`.
- Agregado `@nestjs/throttler` y guard global de rate limiting.
- Agregada validacion de env en el factory de TypeORM.
- Agregadas variables `DB_RETRY_ATTEMPTS`, `DB_RETRY_DELAY_MS`, `THROTTLE_TTL_MS` y `THROTTLE_LIMIT` a `.env.example`.
- Actualizada migracion 002 con `ADD COLUMN IF NOT EXISTS`.
- Agregado audit event para `LICENSE_LIMIT_REACHED`.
- Actualizada documentacion: `README.md`, `STATUS.md`, `CHANGELOG.md`, `SECURITY.md`, `ARCHITECTURE.md`, `CONTRIBUTING.md`, `docs/deployment-plesk.md`, `docs/database.md`, `docs/licensing.md`.

## Resultados reales

- `npm install`: exitoso; 5 vulnerabilidades moderadas sin fix automatico.
- `npm run build`: exitoso.
- `npm run build:api`: exitoso.
- `npm run build:web`: exitoso.
- `npm run lint`: exitoso.
- `npm test`: exitoso, 7 suites y 30 tests.
- `npm --workspace @atlas/api run test:cov`: exitoso, statements 85.79%, lines 86.93%.
- `npm run db:validate`: exitoso, 2 migraciones validadas estaticamente.
- `mysql --version`: falla, cliente no instalado.
- `node apps/api/dist/main.js` con env explicito: falla por `ECONNREFUSED 127.0.0.1:3306`.
- `npm audit --audit-level=moderate`: falla por 5 vulnerabilidades moderadas dev-only en `webpack-dev-server -> sockjs -> uuid`, sin `fixAvailable`.

## Deuda tecnica

- Probar migraciones y login contra MySQL 8 real.
- Sin email transaccional para password reset.
- OpenAPI estatica debe sincronizarse con Swagger generado.
- Web admin necesita paginacion, filtros, feedback de errores por formulario y edicion completa.
- Agregar pruebas e2e con base MySQL de staging/CI.

## Proximos pasos

- Provisionar MySQL local o de staging y ejecutar `npm run db:init`.
- Iniciar API, verificar `/api/v1/health`, `/docs` y login con datos seed.
- Agregar canal de email para password reset.
- Completar OpenAPI estatica o generar artefacto desde Swagger.
- Preparar Sprint 2 solo despues de cerrar pruebas e2e de identidad, tenant isolation y licencias.
