import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server-core';
import mongoose from 'mongoose';
import { afterAll, describe, expect, it } from 'vitest';
import app from '../app.js';
import { connectDatabase } from '../config/db.js';

describe('GET /api/health', () => {
  let mongo;

  afterAll(async () => {
    await mongoose.disconnect();
    await mongo?.stop();
  });

  it('returns 503 when the database is not connected', async () => {
    const response = await request(app).get('/api/health');

    expect(response.status).toBe(503);
    expect(response.body).toEqual({ data: { database: 'disconnected' } });
  });

  it('returns 200 once the database is connected', async () => {
    mongo = await MongoMemoryServer.create();
    await connectDatabase(mongo.getUri());

    const response = await request(app).get('/api/health');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ data: { database: 'connected' } });
  });
});

describe('connectDatabase', () => {
  it('rejects with a helpful message when the URI is missing', async () => {
    await expect(connectDatabase(undefined)).rejects.toThrow('MONGODB_URI is not set');
  });
});
