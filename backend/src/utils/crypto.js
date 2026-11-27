const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const env = require('../config/env');

const BCRYPT_ROUNDS = 10;
const SENSITIVE_KEY_PATTERN = /(password|secret|token)/i;

function isMaskedOrEmpty(value) {
  if (value === undefined || value === null) return true;
  const trimmed = String(value).trim();
  if (!trimmed) return true;
  return /^[•*]+$/.test(trimmed);
}

async function hashSecretIfProvided(value) {
  if (isMaskedOrEmpty(value)) return null;
  return bcrypt.hash(String(value), BCRYPT_ROUNDS);
}

async function verifySecret(plainText, hash) {
  if (!plainText || !hash) return false;
  return bcrypt.compare(String(plainText), String(hash));
}

function createDigitalSignatureHash({ requestId, stepName, approverRole, empCode, timestamp }) {
  const payload = [
    'IMH-ITGC-01',
    requestId || '',
    stepName || '',
    approverRole || '',
    empCode || 'SYSTEM',
    timestamp || new Date().toISOString(),
  ].join('|');

  const digest = crypto
    .createHmac('sha256', env.signSecret)
    .update(payload)
    .digest('hex')
    .slice(0, 24)
    .toUpperCase();

  return `IMH-${digest}`;
}

function sanitizeForAudit(input) {
  if (input === null || input === undefined) return input;
  if (Array.isArray(input)) {
    return input.map((item) => sanitizeForAudit(item));
  }
  if (typeof input === 'object') {
    const clean = {};
    for (const [key, val] of Object.entries(input)) {
      if (SENSITIVE_KEY_PATTERN.test(key)) {
        clean[key] = isMaskedOrEmpty(val) ? '' : '[REDACTED]';
      } else {
        clean[key] = sanitizeForAudit(val);
      }
    }
    return clean;
  }
  return input;
}

module.exports = {
  isMaskedOrEmpty,
  hashSecretIfProvided,
  verifySecret,
  createDigitalSignatureHash,
  sanitizeForAudit,
};
