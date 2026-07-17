# Guía de desarrollo

- Rama principal protegida: `main`.
- Trabajo: `feature/<ticket>-descripcion`.
- Commits convencionales.
- Migraciones inmutables; nunca modificar una ya aplicada.
- Toda tabla de negocio lleva `tenant_id` e índices compuestos.
- Toda operación crítica genera auditoría.
- Cobertura objetivo del núcleo: 80%.
- Los endpoints deben documentarse en Swagger y OpenAPI.
