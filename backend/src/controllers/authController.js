const env = require('../config/env');
const authService = require('../services/authService');
const { setAuthCookie, clearAuthCookie } = require('../utils/token');

async function login(req, res, next) {
  try {
    const result = await authService.login(req.body || {}, req.requestMeta);
    setAuthCookie(res, env.authCookieName, result.token);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

async function register(req, res, next) {
  try {
    const result = await authService.registerUser(req.body || {}, req, req.requestMeta);
    if (!req.get('authorization')) {
      setAuthCookie(res, env.authCookieName, result.token);
    }
    res.status(201).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

async function me(req, res, next) {
  try {
    const session = await authService.requireAuthenticatedUser(req, {
      cookieNames: [env.authCookieName, env.dbCookieName],
    });
    res.json({ success: true, data: { user: session.user } });
  } catch (err) {
    next(err);
  }
}

async function changePassword(req, res, next) {
  try {
    const result = await authService.changePassword(req, req.body || {}, req.requestMeta, {
      cookieNames: [env.authCookieName, env.dbCookieName],
    });
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

async function logout(req, res, next) {
  try {
    const result = await authService.logout(req, req.requestMeta, {
      cookieNames: [env.authCookieName],
    });
    clearAuthCookie(res, env.authCookieName);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  login,
  register,
  me,
  getMe: me,
  changePassword,
  logout,
};
