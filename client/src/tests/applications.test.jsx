import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as service from '../services/applicationService.js';
import { acme, globex, renderApp } from './helpers.jsx';

vi.mock('../services/applicationService.js');
beforeEach(() => vi.resetAllMocks());

const url = () => screen.getByTestId('url').textContent;
const lastFilters = () => service.listApplications.mock.lastCall[0];

describe('list and filters', () => {
  it('lists applications', async () => {
    service.listApplications.mockResolvedValue([acme, globex]);
    renderApp('/applications');

    expect(await screen.findByRole('link', { name: 'Backend Intern' })).toHaveAttribute('href', '/applications/a1');
    expect(screen.getByRole('link', { name: 'QA Intern' })).toBeInTheDocument();
    expect(lastFilters()).toEqual({ search: '', status: '', sort: 'newest' });
  });

  it('puts filters in the URL and sends them to the API', async () => {
    service.listApplications.mockResolvedValue([acme]);
    const user = renderApp('/applications');
    await screen.findByRole('link', { name: 'Backend Intern' });

    await user.selectOptions(screen.getByLabelText('Status'), 'Interview');
    await user.selectOptions(screen.getByLabelText('Sort by'), 'Upcoming interview');
    const callsBeforeTyping = service.listApplications.mock.calls.length;
    await user.type(screen.getByLabelText('Search'), 'acme');

    await waitFor(() => expect(lastFilters()).toEqual({ search: 'acme', status: 'Interview', sort: 'interview' }));
    expect(url()).toBe('/applications?status=Interview&sort=interview&search=acme');
    // Four keystrokes, one request.
    expect(service.listApplications).toHaveBeenCalledTimes(callsBeforeTyping + 1);
  });

  it('reads filters from the URL, ignores unknown values and clears them', async () => {
    service.listApplications.mockResolvedValue([]);
    const user = renderApp('/applications?search=acme&status=Bogus&sort=oldest');

    expect(await screen.findByText('No applications match your filters')).toBeInTheDocument();
    expect(lastFilters()).toEqual({ search: 'acme', status: '', sort: 'oldest' });

    await user.click(screen.getByRole('button', { name: 'Clear filters' }));
    expect(await screen.findByText('No applications yet')).toBeInTheDocument();
    expect(screen.getByLabelText('Search')).toHaveValue('');
    // Clearing filters keeps the chosen order.
    expect(lastFilters()).toEqual({ search: '', status: '', sort: 'oldest' });
  });

  it('keeps every change when filters change faster than the page updates', async () => {
    service.listApplications.mockResolvedValue([acme]);
    renderApp('/applications');
    await screen.findByRole('link', { name: 'Backend Intern' });

    // Inside one act() call, both changes happen before React renders again.
    act(() => {
      fireEvent.change(screen.getByLabelText('Status'), { target: { value: 'Interview' } });
      fireEvent.change(screen.getByLabelText('Sort by'), { target: { value: 'oldest' } });
    });

    await waitFor(() => expect(lastFilters()).toEqual({ search: '', status: 'Interview', sort: 'oldest' }));
  });

  it('ignores a slow response that a newer request has replaced', async () => {
    let finishSlowRequest;
    service.listApplications
      .mockReturnValueOnce(new Promise((resolve) => { finishSlowRequest = resolve; }))
      .mockResolvedValueOnce([globex]);
    const user = renderApp('/applications');

    await user.selectOptions(screen.getByLabelText('Status'), 'Applied');
    await screen.findByRole('link', { name: 'QA Intern' });
    finishSlowRequest([acme]);
    await new Promise((resolve) => { setTimeout(resolve, 20); });

    expect(screen.queryByRole('link', { name: 'Backend Intern' })).not.toBeInTheDocument();
  });
});

describe('status changes', () => {
  it('saves a new status and reloads the list', async () => {
    service.listApplications.mockResolvedValueOnce([acme]).mockResolvedValue([{ ...acme, status: 'Selected' }]);
    service.updateApplicationStatus.mockResolvedValue({ ...acme, status: 'Selected' });
    const user = renderApp('/applications');

    const select = await screen.findByLabelText('Status for Acme, Backend Intern');
    await user.selectOptions(select, 'Selected');

    expect(service.updateApplicationStatus).toHaveBeenCalledWith('a1', 'Selected');
    await waitFor(() => expect(select).toHaveValue('Selected'));
    expect(service.listApplications).toHaveBeenCalledTimes(2);
  });

  it('goes back to the old status when saving fails', async () => {
    service.listApplications.mockResolvedValue([acme]);
    service.updateApplicationStatus.mockRejectedValue(new Error('Database unavailable'));
    const user = renderApp('/applications');

    const select = await screen.findByLabelText('Status for Acme, Backend Intern');
    await user.selectOptions(select, 'Selected');

    expect(await screen.findByRole('alert')).toHaveTextContent('Database unavailable');
    expect(select).toHaveValue('Applied');
  });
});

describe('deleting', () => {
  const openDialog = async (user) => {
    await user.click(await screen.findByRole('button', { name: 'Delete Acme, Backend Intern' }));
    return within(screen.getByRole('dialog'));
  };

  it('asks first, and does nothing when cancelled', async () => {
    service.listApplications.mockResolvedValue([acme]);
    const user = renderApp('/applications');

    const dialog = await openDialog(user);
    await user.click(dialog.getByRole('button', { name: 'Cancel' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(service.deleteApplication).not.toHaveBeenCalled();
  });

  it('deletes after confirmation and reloads the list', async () => {
    service.listApplications.mockResolvedValueOnce([acme]).mockResolvedValue([]);
    service.deleteApplication.mockResolvedValue(null);
    const user = renderApp('/applications');

    const dialog = await openDialog(user);
    await user.click(dialog.getByRole('button', { name: 'Delete application' }));

    expect(service.deleteApplication).toHaveBeenCalledWith('a1');
    expect(await screen.findByText('No applications yet')).toBeInTheDocument();
  });

  it('keeps the dialog open and explains a failure', async () => {
    service.listApplications.mockResolvedValue([acme]);
    service.deleteApplication.mockRejectedValue(new Error('Database unavailable'));
    const user = renderApp('/applications');

    const dialog = await openDialog(user);
    await user.click(dialog.getByRole('button', { name: 'Delete application' }));

    expect(await dialog.findByRole('alert')).toHaveTextContent('Database unavailable');
  });
});

describe('form', () => {
  it('shows errors, focuses the first problem and does not send', async () => {
    const user = renderApp('/applications/new');
    await user.click(screen.getByRole('button', { name: 'Add application' }));

    expect(screen.getByText('Company name is required')).toBeInTheDocument();
    expect(screen.getByText('Job role is required')).toBeInTheDocument();
    expect(screen.getByLabelText(/Company name/)).toHaveFocus();
    expect(service.createApplication).not.toHaveBeenCalled();
  });

  it.each([
    ['Interview date', '2099-01-05', 'Interview time', 'Enter the interview time'],
    ['Interview time', '10:30', 'Interview date', 'Enter the interview date'],
  ])('refuses an interview with only one part: %s', async (filled, value, missing, message) => {
    const user = renderApp('/applications/new');
    await user.type(screen.getByLabelText(/Company name/), 'Acme');
    await user.type(screen.getByLabelText(/Job role/), 'Intern');
    await user.type(screen.getByLabelText(filled), value);
    await user.click(screen.getByRole('button', { name: 'Add application' }));

    expect(screen.getByText(message)).toBeInTheDocument();
    expect(screen.getByLabelText(missing)).toHaveFocus();
    expect(service.createApplication).not.toHaveBeenCalled();

    // Clearing the other part instead means there is no interview, which is allowed.
    await user.clear(screen.getByLabelText(filled));
    await user.click(screen.getByRole('button', { name: 'Add application' }));
    expect(service.createApplication).toHaveBeenCalledWith(expect.objectContaining({ interviewDate: null }));
  });

  it.each([
    ['application date', /Application date/],
    ['interview date', 'Interview date'],
  ])('refuses a partly typed %s', async (name, label) => {
    const user = renderApp('/applications/new');
    await user.type(screen.getByLabelText(/Company name/), 'Acme');
    await user.type(screen.getByLabelText(/Job role/), 'Intern');
    // Chromium reports a day without a month or year as an empty value with badInput set.
    // jsdom cannot represent a partly typed field, so set that state directly.
    Object.defineProperty(screen.getByLabelText(label), 'validity', { value: { badInput: true } });
    await user.click(screen.getByRole('button', { name: 'Add application' }));

    expect(screen.getByText('Enter the full date')).toBeInTheDocument();
    expect(service.createApplication).not.toHaveBeenCalled();
  });

  it('clears an error as its field is corrected, without moving the cursor', async () => {
    const user = renderApp('/applications/new');
    await user.click(screen.getByRole('button', { name: 'Add application' }));
    await user.type(screen.getByLabelText(/Company name/), 'Acme');

    expect(screen.queryByText('Company name is required')).not.toBeInTheDocument();
    expect(screen.getByText('Job role is required')).toBeInTheDocument();
    expect(screen.getByLabelText(/Company name/)).toHaveValue('Acme');
    expect(screen.getByLabelText(/Company name/)).toHaveFocus();
  });

  it('creates an application and opens it', async () => {
    service.createApplication.mockResolvedValue(acme);
    service.getApplication.mockResolvedValue(acme);
    const user = renderApp('/applications/new');

    await user.type(screen.getByLabelText(/Company name/), 'Acme');
    await user.type(screen.getByLabelText(/Job role/), 'Backend Intern');
    await user.click(screen.getByRole('button', { name: 'Add application' }));

    expect(service.createApplication).toHaveBeenCalledWith(
      expect.objectContaining({ companyName: 'Acme', jobRole: 'Backend Intern', status: 'Applied', interviewDate: null }),
    );
    expect(await screen.findByRole('heading', { name: 'Backend Intern' })).toBeInTheDocument();
    expect(url()).toBe('/applications/a1');
  });

  it('creates only one application when the button is double-clicked', async () => {
    service.createApplication.mockReturnValue(new Promise(() => {}));
    const user = renderApp('/applications/new');

    await user.type(screen.getByLabelText(/Company name/), 'Acme');
    await user.type(screen.getByLabelText(/Job role/), 'Intern');
    await user.dblClick(screen.getByRole('button', { name: 'Add application' }));

    expect(service.createApplication).toHaveBeenCalledOnce();
  });

  it('fills in the saved values when editing and keeps them if the server refuses', async () => {
    service.getApplication.mockResolvedValue(acme);
    service.updateApplication.mockRejectedValue(
      Object.assign(new Error('Please correct the highlighted fields'), { fields: { jobUrl: 'Server says no' } }),
    );
    const user = renderApp('/applications/a1/edit');

    const company = await screen.findByLabelText(/Company name/);
    expect(company).toHaveValue('Acme');
    await user.clear(company);
    await user.type(company, 'Acme Ltd');
    await user.click(screen.getByRole('button', { name: 'Save changes' }));

    expect(service.updateApplication).toHaveBeenCalledWith('a1', expect.objectContaining({ companyName: 'Acme Ltd' }));
    expect(await screen.findByText('Server says no')).toBeInTheDocument();
    expect(company).toHaveValue('Acme Ltd');
  });
});

describe('detail and unknown pages', () => {
  it('shows every field', async () => {
    service.getApplication.mockResolvedValue(acme);
    renderApp('/applications/a1');

    expect(await screen.findByText('Build APIs')).toBeInTheDocument();
    expect(screen.getByText('Referred by Sam')).toBeInTheDocument();
    expect(screen.getByText('Not scheduled')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: acme.jobUrl })).toHaveAttribute('rel', 'noreferrer');
  });

  it('explains a missing record', async () => {
    service.getApplication.mockRejectedValue(new Error('Application not found'));
    renderApp('/applications/missing');
    expect(await screen.findByRole('alert')).toHaveTextContent('Application not found');
  });

  it('shows a page for unknown addresses', () => {
    renderApp('/nope');
    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
  });
});
