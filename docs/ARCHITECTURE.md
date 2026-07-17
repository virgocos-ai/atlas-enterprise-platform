# Arquitectura v0.1

## Decisión principal

Monolito modular NestJS con frontend Angular independiente. El aislamiento inicial usa `tenant_id` obligatorio en las tablas de negocio y en cada consulta. La evolución prevista contempla políticas de base de datos, particionamiento y, cuando el volumen lo justifique, separación física por tenant estratégico.

## Dominios del primer incremento

1. Identity and Access Management.
2. Tenancy.
3. Licensing.
4. Audit.
5. Manufacturing master data.

## Regla crítica

Ningún repositorio de negocio puede consultar datos sin `tenant_id`. Las pruebas de aislamiento serán obligatorias en cada módulo.

## Evolución

Licensing, notifications, document storage, BI e IA se podrán extraer como servicios. No se aplicará microservicios prematuramente.
