const ApiError = require('../utils/ApiError');

function notFoundMiddleware(req, _res, next) {
  next(ApiError.notFound(`ไม่พบเส้นทาง API: ${req.method} ${req.originalUrl}`, 'ROUTE_NOT_FOUND'));
}

module.exports = notFoundMiddleware;
