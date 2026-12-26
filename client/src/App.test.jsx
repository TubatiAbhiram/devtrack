import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { expect, it } from 'vitest';
import App from './App.jsx';

it('renders the home route', () => {
  render(
    <MemoryRouter>
      <App />
    </MemoryRouter>,
  );

  expect(screen.getByRole('heading', { name: 'DevTrack' })).toBeInTheDocument();
});
