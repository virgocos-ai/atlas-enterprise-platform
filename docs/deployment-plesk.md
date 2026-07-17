# Deployment on Plesk

## Target

- Linux VPS managed by Plesk.
- Node.js LTS.
- PM2 for API process management.
- Nginx reverse proxy through Plesk additional directives.
- MySQL 8.

## Steps

1. Upload or pull the repository.
2. Create `.env` from `.env.example` and replace all secrets.
3. Run `npm ci`.
4. Apply migrations with `npm run db:init`.
5. Run `npm run build`.
6. Start or reload PM2 with `pm2 startOrReload deployment/ecosystem.config.cjs`.
7. Configure the Plesk document root to `apps/web/dist/atlas-web/browser` if Angular emits browser output, or `apps/web/dist/atlas-web` for the current builder output.
8. Add the Nginx directives from `deployment/nginx-plesk.conf`.

## Notes

- Do not run TypeORM synchronize in production.
- Keep PM2 logs outside the public document root.
- TLS must be enabled at Plesk/Nginx.
