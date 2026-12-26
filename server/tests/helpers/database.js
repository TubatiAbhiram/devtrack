import { MongoMemoryServer } from 'mongodb-memory-server-core';
import mongoose from 'mongoose';
import { afterAll, afterEach, beforeAll } from 'vitest';
import { connectDatabase } from '../../config/db.js';
import { Application } from '../../models/Application.js';

// Gives a test file its own temporary MongoDB, emptied after every test.
export function useTestDatabase() {
  let mongo;

  beforeAll(async () => {
    mongo = await MongoMemoryServer.create();
    await connectDatabase(mongo.getUri('devtrack-test'));
  });

  afterEach(() => Application.deleteMany({}));

  afterAll(async () => {
    await mongoose.disconnect();
    await mongo?.stop();
  });
}
