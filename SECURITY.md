# Security

ATLAS is a multi-tenant SaaS ERP. Security controls must be enforced in the backend and database layer, not only in Angular.

## Implemented Controls

- JWT access tokens with short expiration.
- Rotating refresh tokens persisted as hashed session records.
- Logout and session revocation.
- Password reset tokens stored as hashes with expiration and one-time use.
- TOTP MFA setup, enable and disable flows.
- Bcrypt password hashing.
- Helmet enabled globally.
- CORS configured from `CORS_ORIGINS`.
- Global DTO validation with whitelist and `forbidNonWhitelisted`.
- Uniform HTTP error payloads.
- Global rate limiting with `@nestjs/throttler`.
- Tenant guard that validates `X-Tenant-ID` against the authenticated JWT tenant.
- Granular permission guard.
- Audit logging for mutating API operations.

## Required Production Settings

- Replace every `CHANGE_ME` value before production.
- Use a `JWT_SECRET` of at least 64 random characters.
- Set explicit `CORS_ORIGINS`.
- Use TLS at Nginx/Plesk.
- Keep `synchronize:false` for TypeORM.
- Apply MySQL migrations before starting PM2.
- Run `npm audit` and review dev-only advisories before release.

## Known Security Debt

- Dependency audit reports 5 moderate dev-server advisories through `webpack-dev-server -> sockjs -> uuid`; npm reports no automatic fix.
- No login lockout policy yet.
- No e2e security tests against a real MySQL instance in this workstation.
