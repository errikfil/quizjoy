#!/usr/bin/env bash
set -euo pipefail
if docker container inspect thesis-mysql >/dev/null 2>&1; then
  docker start thesis-mysql >/dev/null
else
  docker run -d --name thesis-mysql -e MYSQL_ALLOW_EMPTY_PASSWORD=yes -e MYSQL_DATABASE=thesis -p 127.0.0.1:3306:3306 -v thesis-mysql-data:/var/lib/mysql mysql:8.4
fi
for attempt in {1..60}; do
  if docker exec thesis-mysql mysqladmin ping --silent >/dev/null 2>&1; then exit 0; fi
  sleep 1
done
printf 'MySQL failed readiness check\n' >&2
exit 1
