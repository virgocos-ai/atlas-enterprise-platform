#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"; cd "$ROOT"
npm ci
npm run build
mkdir -p logs
pm2 startOrReload deployment/ecosystem.config.cjs
pm2 save
printf '
Despliegue terminado. Configure el document root de Plesk al directorio dist del frontend.
'
