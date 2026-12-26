import { afterEach, expect, it, vi } from 'vitest';
import { request } from '../services/apiClient.js';

const respond = (body, status = 200) => vi.fn().mockResolvedValue(new Response(body, { status }));

afterEach(() => vi.unstubAllGlobals());

it('sends JSON and returns the data', async () => {
  const fetch = respond('{"data":{"id":1}}', 201);
  vi.stubGlobal('fetch', fetch);

  expect(await request('/things', { method: 'POST', body: { a: 1 } })).toEqual({ id: 1 });
  expect(fetch).toHaveBeenCalledWith(
    expect.stringMatching(/\/api\/things$/),
    expect.objectContaining({ method: 'POST', body: '{"a":1}', headers: { 'Content-Type': 'application/json' } }),
  );
});

it('returns null for 204 No Content', async () => {
  vi.stubGlobal('fetch', respond(null, 204));
  expect(await request('/things/1', { method: 'DELETE' })).toBeNull();
});

it('passes on the message, status and field errors from the API', async () => {
  vi.stubGlobal('fetch', respond('{"error":{"message":"Bad","fields":{"name":"Required"}}}', 400));
  await expect(request('/things')).rejects.toMatchObject({
    message: 'Bad', status: 400, fields: { name: 'Required' },
  });
});

it('explains when the server cannot be reached', async () => {
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
  await expect(request('/things')).rejects.toThrow('Cannot reach the server');
});

it('handles a response that is not JSON', async () => {
  vi.stubGlobal('fetch', respond('<h1>Bad gateway</h1>', 502));
  await expect(request('/things')).rejects.toMatchObject({
    message: 'The server sent an unexpected response.', status: 502,
  });
});
