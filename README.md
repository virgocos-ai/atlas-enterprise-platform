# ATLAS Enterprise Platform

Plataforma ERP SaaS multiempresa y modular para manufactura, desarrollada por **Nuvora Consulting Group**.

> ATLAS es un nombre técnico provisional del producto. La marca comercial puede sustituirse sin cambiar la arquitectura.

## Alcance de esta entrega

Este repositorio es el **starter funcional del núcleo SaaS**. Incluye:

- API NestJS 11 con versionado `/api/v1`.
- Frontend Angular 22 con componentes standalone.
- MySQL 8 y migración inicial.
- Autenticación JWT.
- Contexto multi-tenant por encabezado `X-Tenant-ID`.
- Roles y permisos base.
- Control de licencias por usuarios activos.
- Auditoría de eventos.
- Empresas, sucursales y usuarios.
- Catálogos iniciales de manufactura.
- OpenAPI inicial.
- PM2, Nginx/Plesk y scripts de despliegue sin Docker.

## Requisitos

- Node.js 24 LTS o superior compatible.
- npm 10 o superior.
- MySQL 8.0.
- Plesk con Node.js y acceso SSH.

## Inicio rápido

```bash
cp .env.example .env
npm install
npm run db:init
npm run dev:api
# En otra terminal
npm run dev:web
```

API: `http://localhost:3000/api/v1`
Web: `http://localhost:4200`
Health: `http://localhost:3000/api/v1/health`

## Usuario inicial

La migración crea únicamente estructura. Ejecute `npm run seed` para crear un tenant y administrador de demostración. Cambie inmediatamente la contraseña.

## Arquitectura

Monorepo npm workspaces con monolito modular. Los dominios de licenciamiento, notificaciones, IA y analítica pueden extraerse posteriormente como servicios independientes.

## Seguridad

No use secretos de ejemplo en producción. Active TLS, MFA, rotación de claves, respaldos cifrados y monitoreo. Consulte `docs/SECURITY.md`.
