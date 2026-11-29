import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { ErrorBoundary } from './ErrorBoundary';

function Broken(): never {
  throw new Error('bug');
}

function renderBroken() {
  vi.spyOn(console, 'error').mockImplementation(() => {}); // React and the boundary both log the error
  render(
    <MemoryRouter>
      <ErrorBoundary>
        <Broken />
      </ErrorBoundary>
    </MemoryRouter>,
  );
}

describe('ErrorBoundary', () => {
  it('given a page that crashes while rendering, when it renders, then an error message is shown', () => {
    // Given / When
    renderBroken();

    // Then
    expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong on this page.');
  });

  it('given a page that crashed, when the error message shows, then it links back to the rovers', () => {
    // Given / When
    renderBroken();

    // Then
    expect(screen.getByRole('link', { name: 'Back to the rovers' })).toHaveAttribute('href', '/');
  });

  it('given a page that crashed, when the reset key changes, then the page renders again', () => {
    // Given
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const { rerender } = render(
      <MemoryRouter>
        <ErrorBoundary resetKey="/curiosity/sol/1">
          <Broken />
        </ErrorBoundary>
      </MemoryRouter>,
    );

    // When
    rerender(
      <MemoryRouter>
        <ErrorBoundary resetKey="/curiosity/sol/2">
          <p>Sol 2</p>
        </ErrorBoundary>
      </MemoryRouter>,
    );

    // Then
    expect(screen.getByText('Sol 2')).toBeInTheDocument();
  });

  it('given a page that works, when it renders, then its content is shown', () => {
    // Given
    const page = <p>Sol 100</p>;

    // When
    render(<ErrorBoundary>{page}</ErrorBoundary>);

    // Then
    expect(screen.getByText('Sol 100')).toBeInTheDocument();
  });
});
