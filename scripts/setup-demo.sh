#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "$0")/.."
if [[ -e .env ]]; then echo 'Ya existe .env; no se sobrescribió.'; exit 1; fi
umask 077
command -v openssl >/dev/null || { echo 'Instala openssl primero.'; exit 1; }
{
  printf 'DB_PASSWORD=%s\n' "$(openssl rand -hex 24)"
  printf 'DB_ROOT_PASSWORD=%s\n' "$(openssl rand -hex 24)"
  printf 'JWT_SECRET=%s\n' "$(openssl rand -hex 32)"
  printf 'ADMIN_USER=admin\n'
  printf 'ADMIN_PASSWORD=%s\n' "$(openssl rand -hex 16)"
} > .env
printf 'Configuración local creada. Consulta ADMIN_PASSWORD en .env de forma privada.\n'
