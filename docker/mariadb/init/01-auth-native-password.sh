#!/bin/sh
# ==============================================================================
# Docker MariaDB Entrypoint Init: Enforce mysql_native_password
# Mounted at /docker-entrypoint-initdb.d/01-auth-native-password.sh
# ==============================================================================
# Ensures the MariaDB application account uses `mysql_native_password`
# (compatible with Node.js `mysql2`) rather than `auth_gssapi` or `unix_socket`,
# using the runtime MARIADB_USER / MARIADB_PASSWORD / MARIADB_DATABASE values.
# ==============================================================================

set -eu

if [ -z "${MARIADB_USER:-}" ] || [ -z "${MARIADB_PASSWORD:-}" ] || [ -z "${MARIADB_DATABASE:-}" ] || [ -z "${MARIADB_ROOT_PASSWORD:-}" ]; then
  echo "ERROR: MARIADB_USER, MARIADB_PASSWORD, MARIADB_DATABASE, and MARIADB_ROOT_PASSWORD must be set." >&2
  exit 1
fi

case "$MARIADB_USER" in
  *[!A-Za-z0-9_]*)
    echo "ERROR: MARIADB_USER must match ^[A-Za-z0-9_]+$." >&2
    exit 1
    ;;
esac

case "$MARIADB_DATABASE" in
  *[!A-Za-z0-9_]*)
    echo "ERROR: MARIADB_DATABASE must match ^[A-Za-z0-9_]+$." >&2
    exit 1
    ;;
esac

if command -v mariadb >/dev/null 2>&1; then
  MYSQL_CLI="mariadb"
elif command -v mysql >/dev/null 2>&1; then
  MYSQL_CLI="mysql"
else
  echo "ERROR: Neither 'mariadb' nor 'mysql' client binary was found in PATH." >&2
  exit 1
fi

ESCAPED_PASSWORD=$(printf '%s' "$MARIADB_PASSWORD" | sed -e 's/\\/\\\\/g' -e "s/'/''/g")

printf '%s\n' \
  "CREATE DATABASE IF NOT EXISTS \`${MARIADB_DATABASE}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;" \
  "CREATE USER IF NOT EXISTS '${MARIADB_USER}'@'%' IDENTIFIED VIA mysql_native_password USING PASSWORD('${ESCAPED_PASSWORD}');" \
  "CREATE USER IF NOT EXISTS '${MARIADB_USER}'@'localhost' IDENTIFIED VIA mysql_native_password USING PASSWORD('${ESCAPED_PASSWORD}');" \
  "ALTER USER '${MARIADB_USER}'@'%' IDENTIFIED VIA mysql_native_password USING PASSWORD('${ESCAPED_PASSWORD}');" \
  "ALTER USER '${MARIADB_USER}'@'localhost' IDENTIFIED VIA mysql_native_password USING PASSWORD('${ESCAPED_PASSWORD}');" \
  "GRANT ALL PRIVILEGES ON \`${MARIADB_DATABASE}\`.* TO '${MARIADB_USER}'@'%';" \
  "GRANT ALL PRIVILEGES ON \`${MARIADB_DATABASE}\`.* TO '${MARIADB_USER}'@'localhost';" \
  "FLUSH PRIVILEGES;" \
  | "$MYSQL_CLI" -uroot -p"${MARIADB_ROOT_PASSWORD}"
