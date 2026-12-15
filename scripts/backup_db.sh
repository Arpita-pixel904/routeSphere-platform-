#!/usr/bin/env bash
set -euo pipefail

BACKUP_DIR="${BACKUP_DIR:-./backups}"
TIMESTAMP="$(date +%Y%m%d_%H%M%S)"
BACKUP_FILE="${BACKUP_DIR}/routesphere_${TIMESTAMP}.sql.gz"

mkdir -p "${BACKUP_DIR}"

if [ -z "${DATABASE_URL:-}" ]; then
  echo "ERROR: DATABASE_URL is not set"
  exit 1
fi

echo "[RouteSphere Backup] Starting PostgreSQL dump to ${BACKUP_FILE}..."
pg_dump "${DATABASE_URL}" | gzip > "${BACKUP_FILE}"
echo "[RouteSphere Backup] Backup completed successfully: ${BACKUP_FILE}"