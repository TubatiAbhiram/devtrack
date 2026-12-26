import mongoose from 'mongoose';
import { HttpError } from '../utils/HttpError.js';

// Used with router.param, so it runs for every route that contains :id.
export function validateObjectId(req, res, next, id) {
  if (!mongoose.isObjectIdOrHexString(id)) {
    throw new HttpError(400, 'Invalid application ID');
  }
  next();
}
