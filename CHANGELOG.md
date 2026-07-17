# Changelog

## 0.2.0 - Sprint 1 Core Administration

- Added rotating refresh tokens with persisted sessions.
- Added logout and session revocation.
- Added secure password reset tokens with one-time use and session revocation after password change.
- Added TOTP MFA setup, enable and disable endpoints.
- Added tenant, company, branch and user CRUD endpoints.
- Added granular permission metadata and guard.
- Enforced license capacity for user creation and reactivation.
- Added global tenant header/JWT matching and uniform HTTP error payloads.
- Added audit interceptor for mutating API calls.
- Added MySQL migration `002_sprint1_security_admin.sql`.
- Added Angular administration screens for users, companies, branches, tenants, security and audit.
- Added backend unit tests and coverage script.

## 0.1.0 - Initial Core Baseline

- Initial ATLAS Enterprise Platform starter with Angular, NestJS, MySQL migration, JWT auth, PM2/Plesk deployment files and modular ERP domains.
