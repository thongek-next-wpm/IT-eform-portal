const env = require('../config/env');
const ApiError = require('../utils/ApiError');

function errorHandler(err, _req, res, _next) {
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({
      success: false,
      error: {
        code: err.code,
        message: err.message,
        details: err.details || undefined,
      },
    });
  }

  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({
      success: false,
      error: {
        code: 'INVALID_JSON',
        message: 'รูปแบบ JSON ในคำขอไม่ถูกต้อง',
      },
    });
  }

  if (err && err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({
      success: false,
      error: {
        code: 'DUPLICATE_ENTRY',
        message: 'ข้อมูลซ้ำกับที่มีอยู่ในฐานข้อมูล',
      },
    });
  }

  if (err && (err.code === 'ER_NO_REFERENCED_ROW_2' || err.code === 'ER_ROW_IS_REFERENCED_2')) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'FOREIGN_KEY_CONSTRAINT',
        message: 'ข้อมูลอ้างอิงไม่ถูกต้องหรือไม่สามารถลบได้เนื่องจากมีรายการที่เชื่อมโยงอยู่',
      },
    });
  }

  if (err && err.code === 'ER_BAD_NULL_ERROR') {
    return res.status(400).json({
      success: false,
      error: {
        code: 'NOT_NULL_CONSTRAINT',
        message: 'ข้อมูลบางคอลัมน์ห้ามเป็นค่าว่าง (NOT NULL)',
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
        message: 'ไม่สามารถเชื่อมต่อฐานข้อมูล MariaDB/MySQL ได้ กรุณาตรวจสอบการตั้งค่า .env และสถานะบริการฐานข้อมูล',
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
      message: env.nodeEnv === 'development' && err?.message ? err.message : 'เกิดข้อผิดพลาดภายในระบบ',
    },
  });
}

module.exports = errorHandler;
