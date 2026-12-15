-- ==============================================================================
-- IMH-IT E-Service Portal — MariaDB Production Authentication Setup
-- Standard: ITGC-01 / Issue #2 (mysql_native_password compatibility for mysql2)
-- ==============================================================================
-- Why this script exists:
--   MariaDB installations (especially on Windows or certain Linux packages) may
--   configure accounts with `auth_gssapi` or `unix_socket`, which Node.js
--   `mysql2` rejects with `ER_NOT_SUPPORTED_AUTH_MODE` / `auth_gssapi_client`.
--   This idempotent script provisions the production application account using
--   `mysql_native_password` so `DB_CLIENT=mysql` connects cleanly.
--
-- Usage (run as MariaDB root/DBA):
--   mariadb -u root -p < backend/sql/mariadb-auth-setup.sql
--
-- IMPORTANT: Replace 'CHANGE_ME_STRONG_PASSWORD' with a strong secret before
-- executing in production, and set the matching DB_USER / DB_PASSWORD in .env.
-- ==============================================================================

CREATE DATABASE IF NOT EXISTS `imh_it_portal`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

-- 1. Create application accounts if they do not yet exist (remote & local)
CREATE USER IF NOT EXISTS 'imh_app'@'%'
  IDENTIFIED VIA mysql_native_password USING PASSWORD('CHANGE_ME_STRONG_PASSWORD');

CREATE USER IF NOT EXISTS 'imh_app'@'localhost'
  IDENTIFIED VIA mysql_native_password USING PASSWORD('CHANGE_ME_STRONG_PASSWORD');

-- 2. Enforce mysql_native_password even if the accounts already existed
--    with another authentication plugin (e.g., auth_gssapi / unix_socket)
ALTER USER 'imh_app'@'%'
  IDENTIFIED VIA mysql_native_password USING PASSWORD('CHANGE_ME_STRONG_PASSWORD');

ALTER USER 'imh_app'@'localhost'
  IDENTIFIED VIA mysql_native_password USING PASSWORD('CHANGE_ME_STRONG_PASSWORD');

-- 3. Grant scoped privileges on the portal database
GRANT ALL PRIVILEGES ON `imh_it_portal`.* TO 'imh_app'@'%';
GRANT ALL PRIVILEGES ON `imh_it_portal`.* TO 'imh_app'@'localhost';

FLUSH PRIVILEGES;

-- ==============================================================================
-- Template for converting an EXISTING MariaDB user from auth_gssapi:
-- ==============================================================================
-- ALTER USER 'your_existing_user'@'%'
--   IDENTIFIED VIA mysql_native_password USING PASSWORD('CHANGE_ME_STRONG_PASSWORD');
-- ALTER USER 'your_existing_user'@'localhost'
--   IDENTIFIED VIA mysql_native_password USING PASSWORD('CHANGE_ME_STRONG_PASSWORD');
-- FLUSH PRIVILEGES;

-- ==============================================================================
-- Verification query (confirm `plugin` = 'mysql_native_password'):
-- ==============================================================================
SELECT User, Host, plugin
FROM mysql.user
WHERE User IN ('imh_app', 'root')
ORDER BY User, Host;
