import mongoose from 'mongoose';
import { ZodError } from 'zod';

export class ApiError extends Error {
  constructor(status, code, message, details) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  let status = error.status || 500;
  let code = error.code || 'SERVER_ERROR';
  let message = error.message || 'Unexpected server error.';
  let details = error.details;

  if (error instanceof ZodError) {
    status = 400; code = 'VALIDATION_ERROR'; message = 'Check the submitted fields.';
    details = error.issues.map(({ path, message: issue }) => ({ field: path.join('.'), message: issue }));
  } else if (error instanceof mongoose.Error.ValidationError) {
    status = 400; code = 'VALIDATION_ERROR'; message = 'Check the submitted fields.';
    details = Object.entries(error.errors).map(([field, issue]) => ({ field, message: issue.message }));
  } else if (error instanceof mongoose.Error.CastError) {
    status = 400; code = 'INVALID_ID'; message = 'Invalid resource identifier.';
  } else if (error.code === 11000) {
    status = 409; code = 'ALREADY_EXISTS'; message = 'That resource already exists.';
  } else if (error.type === 'entity.parse.failed') {
    status = 400; code = 'INVALID_JSON'; message = 'Request body must be valid JSON.';
  } else if (error.type === 'entity.too.large') {
    status = 413; code = 'PAYLOAD_TOO_LARGE'; message = 'Request body is too large.';
  }

  if (status >= 500) {
    console.error('[UNIVERSE API]', error);
    message = 'Something went wrong. Please try again later.';
    code = 'SERVER_ERROR';
    details = undefined;
  }
  res.status(status).json({ error: { code, message, ...(details ? { details } : {}) } });
}