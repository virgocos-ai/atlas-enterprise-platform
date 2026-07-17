# ATLAS Enterprise Platform Status

Fecha de revision: 2026-07-17
Rama: feature/core-stabilization

## Que funciona

- Dependencias instaladas con `npm install`.
- Build completo exitoso:
  - Backend NestJS: `npm run build:api`.
  - Frontend Angular: `npm run build:web`.
- Pruebas disponibles ejecutadas con `npm test`.
  - 2 suites passing.
  - 6 tests passing.
- Autenticacion JWT basica compila y usa expiracion configurable.
- Aislamiento multiempresa reforzado con validacion global de `X-Tenant-ID` contra el `tenantId` del JWT.
- Licenciamiento compila y conserva respuestas HTTP 402 para licencia faltante, vencida o suspendida.
- Migracion inicial MySQL revisada contra entidades TypeORM: tablas y columnas principales coinciden.
- Produccion conserva PM2/Plesk y no usa Docker.

## Que esta incompleto

- No habia pruebas automatizadas en el repositorio base; se agregaron pruebas unitarias iniciales para seguridad JWT y tenant guard, pero falta cobertura de controladores, servicios, login real y repositorios.
- No se pudo ejecutar la migracion contra MySQL local porque el cliente `mysql` no esta instalado en esta maquina.
- No hay flujo de refresh token implementado aunque existen variables `JWT_REFRESH_SECRET` y `JWT_REFRESH_EXPIRES_IN`.
- No hay migraciones incrementales ni herramienta formal de migracion TypeORM; solo existe `001_initial_schema.sql`.
- Auditoria, licenciamiento y manufactura tienen funcionalidad inicial, pero no cubren casos de negocio avanzados.

## Errores encontrados

- El repositorio no estaba inicializado como Git; se creo el repo local, la rama solicitada y un commit base.
- `npm install` fallaba por conflicto entre Angular 22 y TypeScript 5.8.
- Angular 22 no podia ejecutarse con Node `v22.21.0`; el CLI exige Node `22.22.3+`, `24.15.0+` o `26+`.
- El build de API fallaba por `PaymentRequiredException`, que no existe en `@nestjs/common`.
- TypeScript 6 exigia `rootDir` explicito para el layout de salida.
- `npm test` fallaba porque no habia archivos de prueba.
- Riesgo de aislamiento multiempresa: los controladores confiaban en `X-Tenant-ID` sin verificar que coincidiera con el tenant del JWT.
- `npm audit` reporta 5 vulnerabilidades moderadas en dependencias de desarrollo de Angular dev-server:
  - `@angular-devkit/build-angular`
  - `@angular-devkit/build-webpack`
  - `webpack-dev-server`
  - `sockjs`
  - `uuid` via `sockjs`

## Correcciones realizadas

- Alineadas dependencias frontend a Angular 21.2.x, compatible con Node LTS local.
- Alineado TypeScript a `^5.9.3`, compatible con Angular 21 y NestJS.
- Actualizado engine raiz a Node `>=22.12 <27`.
- Agregado `rootDir` al `tsconfig` de API.
- Reemplazado `PaymentRequiredException` por `HttpException` con `HttpStatus.PAYMENT_REQUIRED`.
- Agregado `TenantGuard` global para validar:
  - header `X-Tenant-ID` obligatorio en endpoints protegidos;
  - formato UUID;
  - coincidencia con `request.user.tenantId`.
- Agregada validacion de secretos JWT:
  - minimo 64 caracteres;
  - rechazo de placeholder `CHANGE_ME` en produccion.
- Configurado Jest para TypeScript en `@atlas/api`.
- Agregadas pruebas unitarias para `TenantGuard` y configuracion de seguridad JWT.
- Generado `package-lock.json` reproducible.

## Resultados de verificacion

- `npm install`: exitoso; mantiene 5 vulnerabilidades moderadas sin fix automatico.
- `npm run build`: exitoso.
- `npm test`: exitoso.
- `npm audit --json`: falla por politica de audit con 5 vulnerabilidades moderadas sin `fixAvailable`.
- `mysql --version`: no disponible en esta maquina; no se ejecuto la migracion contra servidor real.

## Proximos pasos recomendados

- Instalar MySQL client/server 8 en entorno de CI o staging y ejecutar `npm run db:init`.
- Agregar pruebas e2e para login, roles, tenant mismatch y limites de licencia.
- Implementar refresh tokens o retirar variables no usadas para evitar falsa expectativa operativa.
- Incorporar una herramienta formal de migraciones para cambios posteriores.
- Revisar actualizacion de Angular cuando exista version compatible con el Node LTS objetivo del servidor.
- Configurar CI para ejecutar `npm ci`, `npm run build`, `npm test` y audit con politica explicita para dependencias dev.
