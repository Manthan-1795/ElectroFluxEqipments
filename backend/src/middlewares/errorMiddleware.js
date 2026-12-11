import env from '../config/env.js';
import AppError from '../utils/AppError.js';

export const notFoundHandler = (req, _res, next) => {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
};

export const errorHandler = (err, _req, res, _next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';
  let errors = err.errors || null;

  if (err.name === 'SequelizeValidationError' || err.name === 'SequelizeUniqueConstraintError') {
    statusCode = err.name === 'SequelizeUniqueConstraintError' ? 409 : 400;
    message = err.name === 'SequelizeUniqueConstraintError' ? 'Duplicate record error' : 'Validation failed';
    errors = err.errors?.map((e) => ({ field: e.path, message: e.message })) || null;
  }

  if (err.name?.startsWith('SequelizeConnection') || err.name === 'SequelizeAccessDeniedError') {
    statusCode = 503;
    message = 'Database connection unavailable';
  }

  if (err.name === 'MulterError') {
    statusCode = 400;
    message = err.code === 'LIMIT_FILE_SIZE' ? 'Uploaded file exceeds maximum allowed size' : err.message;
  }

  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = err.name === 'TokenExpiredError' ? 'Authentication token expired' : 'Invalid authentication token';
  }

  if (statusCode >= 500 && !err.isOperational && env.nodeEnv === 'production') {
    message = 'Internal Server Error';
  }

  const response = { success: false, message };
  if (errors) response.errors = errors;
  if (env.nodeEnv === 'development' && err.stack) {
    response.stack = err.stack;
  }

  return res.status(statusCode).json(response);
};
