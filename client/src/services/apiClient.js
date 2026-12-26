const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:5000/api';

export class ApiError extends Error {
  constructor(message, { status, fields = {} } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fields = fields;
  }
}

// Sends a request and returns the "data" part of the response, or throws an ApiError
// whose message can be shown to the user.
export async function request(path, { method = 'GET', body, signal } = {}) {
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      signal,
      headers: body && { 'Content-Type': 'application/json' },
      body: body && JSON.stringify(body),
    });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new ApiError('Cannot reach the server. Check that it is running and try again.');
  }

  if (response.status === 204) return null;

  // Something other than our API, such as a proxy, may answer with a non-JSON page.
  const payload = await response.json().catch(() => null);
  if (!response.ok || !payload) {
    throw new ApiError(payload?.error?.message ?? 'The server sent an unexpected response.', {
      status: response.status,
      fields: payload?.error?.fields,
    });
  }
  return payload.data;
}
