# Seguridad

- JWT de corta duración; agregar refresh tokens rotativos en el siguiente incremento.
- Contraseñas con bcrypt costo 12.
- TLS obligatorio en producción.
- Secretos fuera del repositorio.
- Validación DTO con lista blanca.
- Helmet y CORS restringido.
- RBAC en backend; nunca confiar en la interfaz.
- Auditoría de cambios críticos.
- Rate limiting, MFA, bloqueo adaptativo y recuperación segura son tareas P0 antes de salida comercial.
- Ejecutar SAST, pruebas de dependencias y DAST en CI.
- Integrar Wazuh y políticas de hardening del VPS/Plesk.
