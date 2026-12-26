import request from 'supertest';
import { describe, expect, it } from 'vitest';
import app from '../app.js';
import { Application } from '../models/Application.js';
import { buildApplication, dateOnly, daysFromNow } from './helpers/applications.js';
import { useTestDatabase } from './helpers/database.js';

const URL = '/api/applications';
const MISSING_ID = '507f1f77bcf86cd799439011';

const post = (overrides) => request(app).post(URL).send(buildApplication(overrides));
async function create(overrides) {
  const response = await post(overrides);
  expect(response.status).toBe(201);
  return response.body.data;
}

useTestDatabase();

describe('POST /api/applications', () => {
  it('creates an application and stores it', async () => {
    const interviewDate = daysFromNow(3);
    const response = await post({
      companyName: '  Frigga  ',
      status: 'Interview',
      interviewDate,
      jobUrl: 'https://example.com/jobs/1',
      notes: 'Referred by a friend',
    });

    expect(response.status).toBe(201);
    expect(response.headers.location).toBe(`${URL}/${response.body.data._id}`);
    expect(response.body.data).toMatchObject({
      companyName: 'Frigga',
      status: 'Interview',
      applicationDate: dateOnly(-10),
      interviewDate,
      createdAt: expect.any(String),
    });
    expect(await Application.countDocuments()).toBe(1);
  });

  it('applies defaults to optional fields', async () => {
    const data = await create({ status: undefined });
    expect(data).toMatchObject({
      status: 'Applied', description: '', notes: '', jobUrl: '', interviewDate: null,
    });
  });

  it('reports every missing required field', async () => {
    const response = await request(app).post(URL).send({});
    expect(response.status).toBe(400);
    expect(response.body.error.fields).toEqual({
      companyName: 'Company name is required',
      jobRole: 'Job role is required',
      applicationDate: 'Application date is required',
    });
  });

  it('handles a request with no body', async () => {
    const response = await request(app).post(URL);
    expect(response.status).toBe(400);
  });

  it.each([
    ['companyName', '   '],
    ['companyName', 'x'.repeat(101)],
    ['companyName', { $gt: '' }],
    ['jobRole', 'x'.repeat(101)],
    ['description', 'x'.repeat(2001)],
    ['notes', 'x'.repeat(2001)],
    ['status', 'Ghosted'],
    ['applicationDate', 'yesterday'],
    ['applicationDate', '2026-02-31'],
    ['applicationDate', 5],
    ['applicationDate', dateOnly(3)],
    ['applicationDate', '0026-12-20'],
    ['interviewDate', '2026-02-31T10:00:00Z'],
    ['interviewDate', '2030-01-01T10:00'],
    ['interviewDate', daysFromNow(-20)],
    ['jobUrl', 'not a url'],
    ['jobUrl', 'http:example.com'],
    ['jobUrl', 'javascript:alert(1)'],
  ])('rejects invalid %s: %j', async (field, value) => {
    const response = await post({ [field]: value });
    expect(response.status).toBe(400);
    expect(Object.keys(response.body.error.fields)).toEqual([field]);
    expect(await Application.countDocuments()).toBe(0);
  });

  it('accepts an interview on the application date', async () => {
    const today = dateOnly(0);
    await create({ applicationDate: today, interviewDate: `${today}T09:00:00+05:30` });
  });

  it('ignores fields that clients must not control', async () => {
    const data = await create({ _id: MISSING_ID, createdAt: '2000-01-01', isAdmin: true });
    expect(data._id).not.toBe(MISSING_ID);
    expect(data.createdAt).not.toMatch(/^2000/);
    expect(data).not.toHaveProperty('isAdmin');
  });
});

describe('GET /api/applications', () => {
  const list = async (query) => {
    const response = await request(app).get(URL).query(query);
    expect(response.status).toBe(200);
    return response.body.data.map((application) => application.companyName);
  };

  it('returns an empty list when there are no applications', async () => {
    expect(await list()).toEqual([]);
  });

  it('sorts by application date in both directions', async () => {
    await create({ companyName: 'Middle', applicationDate: dateOnly(-5) });
    await create({ companyName: 'Old', applicationDate: dateOnly(-9) });
    await create({ companyName: 'New', applicationDate: dateOnly(-1) });

    expect(await list()).toEqual(['New', 'Middle', 'Old']);
    expect(await list({ sort: 'oldest' })).toEqual(['Old', 'Middle', 'New']);
  });

  it('sorts upcoming interviews first, then the rest by newest', async () => {
    await create({ companyName: 'None', applicationDate: dateOnly(-9) });
    await create({ companyName: 'Later', interviewDate: daysFromNow(8) });
    await create({ companyName: 'Past', applicationDate: dateOnly(-5), interviewDate: daysFromNow(-1) });
    await create({ companyName: 'Sooner', interviewDate: daysFromNow(2) });
    await create({
      companyName: 'Rejected', status: 'Rejected', applicationDate: dateOnly(-3), interviewDate: daysFromNow(1),
    });

    expect(await list({ sort: 'interview' })).toEqual(['Sooner', 'Later', 'Rejected', 'Past', 'None']);
  });

  it('searches company and role, ignoring case', async () => {
    await create({ companyName: 'Reactive Labs', jobRole: 'Tester' });
    await create({ companyName: 'Globex', jobRole: 'React Developer' });
    await create({ companyName: 'Initech', jobRole: 'Analyst' });

    expect((await list({ search: ' REACT ' })).sort()).toEqual(['Globex', 'Reactive Labs']);
  });

  it('treats regex characters in a search as plain text', async () => {
    await create({ companyName: 'C++ Studio' });
    await create({ companyName: 'Other' });

    expect(await list({ search: 'c++' })).toEqual(['C++ Studio']);
    expect(await list({ search: '.*' })).toEqual([]);
    expect(await list({ search: '(' })).toEqual([]);
  });

  it('combines search, status and interview sorting', async () => {
    await create({ companyName: 'Acme One', status: 'Interview', interviewDate: daysFromNow(4) });
    await create({ companyName: 'Acme Two', status: 'Interview' });
    await create({ companyName: 'Acme Three', status: 'Applied' });
    await create({ companyName: 'Globex', status: 'Interview' });

    expect(await list({ search: 'acme', status: 'Interview', sort: 'interview' })).toEqual([
      'Acme One', 'Acme Two',
    ]);
  });

  it.each([
    ['status', 'status=Ghosted'],
    ['status', 'status=Applied&status=Rejected'],
    ['sort', 'sort=salary'],
    ['search', 'search=a&search=b'],
    ['search', `search=${'x'.repeat(101)}`],
    ['search', 'search=a%00b'],
  ])('rejects an invalid %s parameter', async (field, query) => {
    const response = await request(app).get(`${URL}?${query}`);
    expect(response.status).toBe(400);
    expect(response.body.error.fields).toHaveProperty(field);
  });

  it('does not treat operators in the query string as MongoDB operators', async () => {
    await create();
    // "status[$ne]" is an unknown parameter name, so it is ignored.
    expect(await list('status[$ne]=Applied')).toEqual(['Acme']);
  });
});

describe('GET /api/applications/:id', () => {
  it('returns one application', async () => {
    const created = await create();
    const response = await request(app).get(`${URL}/${created._id}`);
    expect(response.status).toBe(200);
    expect(response.body.data).toEqual(created);
  });
});

describe('PUT /api/applications/:id', () => {
  const put = (id, body) => request(app).put(`${URL}/${id}`).send(body);

  it('replaces the application and clears omitted optional fields', async () => {
    const created = await create({ notes: 'Old', interviewDate: daysFromNow(2) });
    const response = await put(created._id, buildApplication({ companyName: 'Renamed' }));

    expect(response.status).toBe(200);
    expect(response.body.data).toMatchObject({
      _id: created._id, companyName: 'Renamed', notes: '', interviewDate: null, createdAt: created.createdAt,
    });
    const stored = await Application.findById(created._id);
    expect(stored.companyName).toBe('Renamed');
  });

  it('accepts a record exactly as the API returned it', async () => {
    const created = await create({ interviewDate: daysFromNow(2) });
    const response = await put(created._id, created);
    expect(response.status).toBe(200);
    expect(response.body.data).toMatchObject({
      applicationDate: created.applicationDate, interviewDate: created.interviewDate,
    });
  });

  it('requires a status instead of silently resetting it', async () => {
    const created = await create({ status: 'Interview' });
    const response = await put(created._id, buildApplication({ status: undefined }));
    expect(response.status).toBe(400);
    expect(response.body.error.fields).toEqual({ status: 'Status is required' });
  });

  it('checks the interview date when only the application date changes', async () => {
    const created = await create({ applicationDate: dateOnly(-10), interviewDate: daysFromNow(-8) });
    const response = await put(created._id, { ...created, applicationDate: dateOnly(-2) });
    expect(response.status).toBe(400);
    expect(response.body.error.fields).toHaveProperty('interviewDate');
    const stored = await Application.findById(created._id);
    expect(stored.toJSON().applicationDate).toBe(dateOnly(-10));
  });
});

describe('PATCH /api/applications/:id/status', () => {
  const patch = (id, body) => request(app).patch(`${URL}/${id}/status`).send(body);

  it('changes only the status', async () => {
    const created = await create({ notes: 'Keep me' });
    const response = await patch(created._id, { status: 'Selected', notes: 'Ignored' });
    expect(response.status).toBe(200);
    expect(response.body.data).toMatchObject({ status: 'Selected', notes: 'Keep me' });
  });

  it.each([[{ status: 'Ghosted' }], [{}], [undefined]])('rejects %j', async (body) => {
    const created = await create();
    const response = await patch(created._id, body);
    expect(response.status).toBe(400);
    expect(response.body.error.fields).toHaveProperty('status');
  });
});

describe('DELETE /api/applications/:id', () => {
  it('deletes only the chosen application', async () => {
    const target = await create();
    const other = await create();
    const response = await request(app).delete(`${URL}/${target._id}`);

    expect(response.status).toBe(204);
    expect(await Application.exists({ _id: target._id })).toBeNull();
    expect(await Application.exists({ _id: other._id })).not.toBeNull();
  });
});

describe('invalid and missing IDs', () => {
  const routes = [
    ['get', ''],
    ['put', ''],
    ['delete', ''],
    ['patch', '/status'],
  ];
  const send = (method, id, suffix) => request(app)[method](`${URL}/${id}${suffix}`).send(buildApplication());

  it.each(routes)('%s returns 400 for an invalid ID', async (method, suffix) => {
    // Twelve characters, which Mongoose's looser isValidObjectId check would accept.
    for (const id of ['123', 'twelve-chars']) {
      const response = await send(method, id, suffix);
      expect(response.status).toBe(400);
      expect(response.body).toEqual({ error: { message: 'Invalid application ID' } });
    }
  });

  it.each(routes)('%s returns 404 for a missing record', async (method, suffix) => {
    const response = await send(method, MISSING_ID, suffix);
    expect(response.status).toBe(404);
    expect(response.body).toEqual({ error: { message: 'Application not found' } });
  });
});
