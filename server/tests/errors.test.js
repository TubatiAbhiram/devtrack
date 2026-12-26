import mongoose from 'mongoose';
import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import app from '../app.js';
import { Application } from '../models/Application.js';
import { buildApplication } from './helpers/applications.js';
import { useTestDatabase } from './helpers/database.js';

const URL = '/api/applications';

useTestDatabase();

// Server errors are logged on purpose. Silence them here and check they were reported.
beforeEach(() => vi.spyOn(console, 'error').mockImplementation(() => {}));
afterEach(() => vi.restoreAllMocks());

describe('request errors', () => {
  it('returns 400 for malformed JSON', async () => {
    const response = await request(app).post(URL).type('json').send('{"companyName":');
    expect(response.status).toBe(400);
    expect(response.body).toEqual({ error: { message: 'Request body is not valid JSON' } });
  });

  it('returns 413 for an oversized body', async () => {
    const response = await request(app).post(URL).send(buildApplication({ notes: 'x'.repeat(60_000) }));
    expect(response.status).toBe(413);
  });

  it('returns 400 for a malformed URL', async () => {
    const response = await request(app).get(`${URL}/%E0%A4%A`);
    expect(response.status).toBe(400);
  });

  it('returns 404 for an unknown route', async () => {
    const response = await request(app).get('/api/unknown');
    expect(response.status).toBe(404);
    expect(response.body).toEqual({ error: { message: 'Route not found' } });
  });
});

describe('server and database errors', () => {
  it('hides the details of an unexpected error but logs it', async () => {
    vi.spyOn(Application, 'findById').mockRejectedValue(new Error('secret detail'));
    const response = await request(app).get(`${URL}/507f1f77bcf86cd799439011`);

    expect(response.status).toBe(500);
    expect(response.body).toEqual({ error: { message: 'Something went wrong on the server' } });
    expect(console.error).toHaveBeenCalledOnce();
  });

  it('returns 503 when the connection fails during a query', async () => {
    const networkError = new mongoose.mongo.MongoNetworkError('connection to 10.0.0.1 closed');
    vi.spyOn(Application, 'findById').mockRejectedValue(networkError);
    const response = await request(app).get(`${URL}/507f1f77bcf86cd799439011`);

    expect(response.status).toBe(503);
    expect(response.text).not.toContain('10.0.0.1');
  });

  it('returns 404 when a record is deleted while it is being updated', async () => {
    const application = await Application.create(buildApplication());
    const findById = Application.findById.bind(Application);
    vi.spyOn(Application, 'findById').mockImplementation(async (id) => {
      const found = await findById(id);
      await Application.deleteOne({ _id: id });
      return found;
    });

    const response = await request(app).patch(`${URL}/${application.id}/status`).send({ status: 'Selected' });
    expect(response.status).toBe(404);
  });

  it('returns 503 straight away while the database is disconnected', async () => {
    const uri = `mongodb://${mongoose.connection.host}:${mongoose.connection.port}/devtrack-test`;
    await mongoose.disconnect();
    try {
      for (const path of [URL, '/api/dashboard/stats']) {
        const response = await request(app).get(path);
        expect(response.status).toBe(503);
      }
    } finally {
      await mongoose.connect(uri);
    }
  });
});
