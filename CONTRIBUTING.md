# Contributing

## Local Workflow

```bash
npm install
npm run db:validate
npm run build
npm run lint
npm test
```

Run `npm --workspace @atlas/api run test:cov` before opening review-sensitive changes.

## Rules

- Keep Angular, NestJS, MySQL, Node.js LTS, PM2 and Plesk compatibility.
- Do not introduce Docker.
- Preserve the modular monolith.
- Add DTO validation for every request body.
- Scope business data by tenant.
- Add or update migrations for schema changes.
- Update `STATUS.md` and `CHANGELOG.md` for stabilization work.
