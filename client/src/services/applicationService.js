import { request } from './apiClient.js';

export function listApplications({ search, status, sort }, signal) {
  const params = new URLSearchParams({ sort });
  if (search) params.set('search', search);
  if (status) params.set('status', status);
  return request(`/applications?${params}`, { signal });
}

export const getApplication = (id, signal) =>
  request(`/applications/${encodeURIComponent(id)}`, { signal });

export const createApplication = (application) =>
  request('/applications', { method: 'POST', body: application });

export const updateApplication = (id, application) =>
  request(`/applications/${encodeURIComponent(id)}`, { method: 'PUT', body: application });

export const updateApplicationStatus = (id, status) =>
  request(`/applications/${encodeURIComponent(id)}/status`, { method: 'PATCH', body: { status } });

export const deleteApplication = (id) =>
  request(`/applications/${encodeURIComponent(id)}`, { method: 'DELETE' });

export const getDashboardStats = (signal) => request('/dashboard/stats', { signal });
