import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

export const notFoundHandler = (req, _res, next) => {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
};

export const errorHandler = (err, _req, res, _next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let errors = err.errors || null;

  if (err.code === 11000) {
    statusCode = 409;
    const duplicateField = Object.keys(err.keyPattern || err.keyValue || {})[0] || 'email';
    message =
      duplicateField === 'email'
        ? 'An account with this email address already exists.'
        : `Duplicate value for ${duplicateField}.`;
  } else if (err.name === 'ValidationError') {
    statusCode = 400;
    const fieldErrors = {};
    for (const [field, detail] of Object.entries(err.errors || {})) {
      fieldErrors[field] = detail.message;
    }
    errors = fieldErrors;
    message = Object.values(fieldErrors)[0] || 'Validation failed';
  } else if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid ${err.path}: ${err.value}`;
  }

  if (statusCode === 500 && env.isProduction) {
    message = 'Internal server error';
  }

  const payload = {
    success: false,
    message,
    ...(errors ? { errors } : {}),
    ...(!env.isProduction && statusCode === 500 ? { stack: err.stack } : {}),
  };

  res.status(statusCode).json(payload);
};
