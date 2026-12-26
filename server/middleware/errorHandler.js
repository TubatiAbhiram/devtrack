import mongoose from 'mongoose';
import { HttpError } from '../utils/HttpError.js';

const { MongoNetworkError, MongoServerSelectionError } = mongoose.mongo;

export function notFound(req, res) {
  throw new HttpError(404, 'Route not found');
}

function describeFieldError(error) {
  if (error.name !== 'CastError') return error.message;
  return error.kind === 'date' ? 'Enter a valid date' : 'Enter a valid value';
}

function fromValidationError(error) {
  const fields = Object.fromEntries(
    Object.entries(error.errors).map(([field, fieldError]) => [field, describeFieldError(fieldError)]),
  );
  return new HttpError(400, 'Please correct the highlighted fields', fields);
}

// Turns library errors into errors that are safe to show. Anything unknown becomes a 500.
function toHttpError(error) {
  if (error instanceof HttpError) return error;
  if (error instanceof mongoose.Error.ValidationError) return fromValidationError(error);
  // The application was deleted between being loaded and being saved.
  if (error instanceof mongoose.Error.DocumentNotFoundError) {
    return new HttpError(404, 'Application not found');
  }
  if (error instanceof MongoNetworkError || error instanceof MongoServerSelectionError) {
    return new HttpError(503, 'The database is unavailable. Please try again shortly.');
  }
  if (error.type === 'entity.parse.failed') {
    return new HttpError(400, 'Request body is not valid JSON');
  }
  if (error.type === 'entity.too.large') {
    return new HttpError(413, 'Request body is too large');
  }
  // Other request errors raised by Express, such as a malformed URL.
  if (error.status >= 400 && error.status < 500) {
    return new HttpError(error.status, 'Invalid request');
  }
  return new HttpError(500, 'Something went wrong on the server');
}

// Express recognises error handlers by their four parameters, so next must stay.
export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);

  const { status, message, fields } = toHttpError(error);
  if (status >= 500) console.error(`${req.method} ${req.path} failed:`, error);

  res.status(status).json({ error: { message, ...(fields && { fields }) } });
}
