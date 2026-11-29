import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { AppRoutes } from '../App';
import type { Rover } from '../rovers';

export function renderApp({ path = '/', rovers }: { path?: string; rovers: Rover[] }) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes rovers={rovers} />
    </MemoryRouter>,
  );
}
