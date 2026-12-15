const env = require('../config/env');
const ApiError = require('../utils/ApiError');
const { resolveRequestLang, localizeErrorMessage } = require('../utils/i18n');

function isUnsupportedAuthPluginError(err) {
  if (!err) return false;
  if (err.code === 'ER_NOT_SUPPORTED_AUTH_MODE') return true;
  const message = String(err.message || '').toLowerCase();
  return (
    message.includes('auth_gssapi') ||
    message.includes('client does not support authentication protocol')
  );
}

function errorHandler(err, req, res, _next) {
  const lang = resolveRequestLang(req);
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      success: false,
      error: {
        code: err.code,
        message: localizeErrorMessage(err.message, err.code, lang),
        details: err.details || undefined,
      },
    });
  }

  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      error: {
        code: 'INVALID_JSON',
        message: localizeErrorMessage('รูปแบบ JSON ในคำขอไม่ถูกต้อง', 'INVALID_JSON', lang),
      },
    });
  }

  if (err && err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({
      success: false,
      error: {
        code: 'DUPLICATE_ENTRY',
        message: localizeErrorMessage('ข้อมูลซ้ำกับที่มีอยู่ในฐานข้อมูล', 'DUPLICATE_ENTRY', lang),
      },
    });
  }

  if (err && (err.code === 'ER_NO_REFERENCED_ROW_2' || err.code === 'ER_ROW_IS_REFERENCED_2')) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'FOREIGN_KEY_CONSTRAINT',
        message: localizeErrorMessage(
          'ข้อมูลอ้างอิงไม่ถูกต้องหรือไม่สามารถลบได้เนื่องจากมีรายการที่เชื่อมโยงอยู่',
          'FOREIGN_KEY_CONSTRAINT',
          lang
        ),
      },
    });
  }

  if (err && err.code === 'ER_BAD_NULL_ERROR') {
    return res.status(400).json({
      success: false,
      error: {
        code: 'NOT_NULL_CONSTRAINT',
        message: localizeErrorMessage('ข้อมูลบางคอลัมน์ห้ามเป็นค่าว่าง (NOT NULL)', 'NOT_NULL_CONSTRAINT', lang),
      },
    });
  }

  if (isUnsupportedAuthPluginError(err)) {
    return res.status(503).json({
      success: false,
      error: {
        code: 'DATABASE_UNAVAILABLE',
        message: localizeErrorMessage(
          'ฐานข้อมูล MariaDB ใช้ปลั๊กอินยืนยันตัวตนที่ไม่รองรับ (เช่น auth_gssapi) กรุณาเปลี่ยนบัญชีผู้ใช้ฐานข้อมูลให้ใช้ mysql_native_password (ดู backend/sql/mariadb-auth-setup.sql)',
          'DATABASE_UNAVAILABLE',
          lang
        ),
      },
    });
  }

  if (
    err &&
    ['ECONNREFUSED', 'PROTOCOL_CONNECTION_LOST', 'ER_ACCESS_DENIED_ERROR', 'ER_BAD_DB_ERROR'].includes(
      err.code
    )
  ) {
    return res.status(503).json({
      success: false,
      error: {
        code: 'DATABASE_UNAVAILABLE',
        message: localizeErrorMessage(
          'ไม่สามารถเชื่อมต่อฐานข้อมูล MariaDB/MySQL ได้ กรุณาตรวจสอบการตั้งค่า .env และสถานะบริการฐานข้อมูล',
          'DATABASE_UNAVAILABLE',
          lang
        ),
      },
    });
  }

  if (env.nodeEnv !== 'test') {
    console.error('[UnhandledError]', err);
  }

  return res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_SERVER_ERROR',
      message:
        env.nodeEnv === 'development' && err?.message
          ? err.message
          : localizeErrorMessage('เกิดข้อผิดพลาดภายในระบบ', 'INTERNAL_SERVER_ERROR', lang),
    },
  });
}

module.exports = errorHandler;
