import { isDatabaseConnected } from '../config/db.js';
import { HttpError } from '../utils/HttpError.js';

// Without this, Mongoose holds queries for 10 seconds while the database is offline.
export function requireDatabase(req, res, next) {
  if (!isDatabaseConnected()) {
    throw new HttpError(503, 'The database is unavailable. Please try again shortly.');
  }
  next();
}
