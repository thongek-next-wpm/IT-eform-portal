const crypto = require('crypto');
const env = require('../config/env');

function toBase64Url(input) {
  return Buffer.from(input).toString('base64url');
}

function fromBase64Url(str) {
  return Buffer.from(str, 'base64url').toString('utf8');
}

function signSegment(unsignedToken) {
  return crypto
    .createHmac('sha256', env.jwtSecret)
    .update(unsignedToken)
    .digest('base64url');
}

/**
 * Issue a signed HS256 token compatible with standard JWT structure.
 */
function signAuthToken(payload, { expiresInSeconds = 43200 } = {}) {
  const nowSec = Math.floor(Date.now() / 1000);
  const headerPart = toBase64Url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payloadPart = toBase64Url(
    JSON.stringify({
      ...payload,
      iat: nowSec,
      exp: nowSec + expiresInSeconds,
    })
  );
  const unsigned = `${headerPart}.${payloadPart}`;
  const signature = signSegment(unsigned);
  return `${unsigned}.${signature}`;
}

/**
 * Verify token signature and expiration; returns decoded claims or null.
 */
function verifyAuthToken(token) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.trim().split('.');
  if (parts.length !== 3) return null;

  const [headerPart, payloadPart, sigPart] = parts;
  const expectedSig = signSegment(`${headerPart}.${payloadPart}`);
  const actualBuf = Buffer.from(sigPart);
  const expectedBuf = Buffer.from(expectedSig);

  if (actualBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(actualBuf, expectedBuf)) return null;

  try {
    const claims = JSON.parse(fromBase64Url(payloadPart));
    const nowSec = Math.floor(Date.now() / 1000);
    if (!claims || typeof claims !== 'object') return null;
    if (claims.exp && Number(claims.exp) <= nowSec) return null;
    return claims;
  } catch (_err) {
    return null;
  }
}

function parseCookies(cookieHeader) {
  const cookies = {};
  if (!cookieHeader || typeof cookieHeader !== 'string') return cookies;

  for (const part of cookieHeader.split(';')) {
    const eqIdx = part.indexOf('=');
    if (eqIdx <= 0) continue;
    const key = part.slice(0, eqIdx).trim();
    const rawVal = part.slice(eqIdx + 1).trim();
    try {
      cookies[key] = decodeURIComponent(rawVal);
    } catch (_err) {
      cookies[key] = rawVal;
    }
  }
  return cookies;
}

function extractRequestToken(req, cookieNames = [env.authCookieName]) {
  const authHeader = req.get('authorization') || '';
  if (/^Bearer\s+/i.test(authHeader)) {
    const bearer = authHeader.replace(/^Bearer\s+/i, '').trim();
    if (bearer) return bearer;
  }

  const cookies = parseCookies(req.get('cookie'));
  for (const name of cookieNames) {
    if (cookies[name]) return cookies[name];
  }
  return null;
}

function setAuthCookie(res, name, token, maxAgeSeconds = 43200) {
  res.cookie(name, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.nodeEnv === 'production',
    path: '/',
    maxAge: maxAgeSeconds * 1000,
  });
}

function clearAuthCookie(res, name) {
  res.clearCookie(name, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
  });
}

module.exports = {
  signAuthToken,
  verifyAuthToken,
  parseCookies,
  extractRequestToken,
  setAuthCookie,
  clearAuthCookie,
};
