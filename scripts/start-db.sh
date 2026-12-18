#!/usr/bin/env bash
set -euo pipefail

# Local development only. Credentials must come from the caller's environment.
: "${MYSQL_ROOT_PASSWORD:?Set MYSQL_ROOT_PASSWORD before starting MySQL}"
: "${MYSQL_PASSWORD:?Set MYSQL_PASSWORD before starting MySQL}"
if [[ "${MYSQL_ROOT_PASSWORD}" == "${MYSQL_PASSWORD}" ]]; then
  printf 'Use different root and application passwords.\n' >&2
  exit 1
fi
export MYSQL_ROOT_PASSWORD MYSQL_PASSWORD

# Use a new container and volume so the previous passwordless database is preserved.
container=thesis-mysql-secure
volume=thesis-mysql-secure-data

if docker container inspect "$container" >/dev/null 2>&1; then
  docker start "$container" >/dev/null
else
  docker run -d --name "$container" \
    -e MYSQL_ROOT_PASSWORD -e MYSQL_PASSWORD \
    -e MYSQL_DATABASE=thesis -e MYSQL_USER=thesis_app \
    -p 127.0.0.1:3306:3306 -v "$volume:/var/lib/mysql" mysql:8.4 >/dev/null
fi

# Check real authenticated database access, not just whether the process responds.
for attempt in {1..60}; do
  if MYSQL_PWD="$MYSQL_PASSWORD" docker exec -e MYSQL_PWD "$container" \
    mysql --protocol=TCP -h 127.0.0.1 -u thesis_app -D thesis -N -e 'SELECT 1' >/dev/null 2>&1; then
    exit 0
  fi
  sleep 1
done
printf 'MySQL readiness failed. Check the existing volume credentials and container logs; do not delete the volume.\n' >&2
exit 1
