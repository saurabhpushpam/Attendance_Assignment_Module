const logger = require('../utils/logger');
const { sendError } = require('../utils/response.util');

/**
 * Global Error Handler Middleware
 * Must be registered LAST in Express middleware chain
 */
const errorHandler = (err, req, res, next) => {
  logger.error(`${err.name}: ${err.message}`, { stack: err.stack, path: req.path });

  // Sequelize validation errors
  if (err.name === 'SequelizeValidationError' || err.name === 'SequelizeUniqueConstraintError') {
    const messages = err.errors.map((e) => e.message);
    return sendError(res, 'Validation failed', 400, messages);
  }

  // Sequelize foreign key constraint
  if (err.name === 'SequelizeForeignKeyConstraintError') {
    return sendError(res, 'Referenced record not found', 400);
  }

  // JWT errors (fallback)
  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    return sendError(res, 'Authentication failed', 401);
  }

  // Joi validation errors (thrown manually)
  if (err.isJoi) {
    return sendError(
      res,
      'Validation failed',
      400,
      err.details.map((d) => d.message)
    );
  }

  // Default 500
  return sendError(
    res,
    process.env.NODE_ENV === 'production' ? 'Internal Server Error' : err.message,
    err.statusCode || 500
  );
};

/**
 * 404 Not Found Handler
 */
const notFound = (req, res) => {
  return sendError(res, `Route ${req.method} ${req.originalUrl} not found`, 404);
};

module.exports = { errorHandler, notFound };
