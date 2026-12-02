import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { anActiveRover } from '../test/builders';
import { renderApp } from '../test/renderApp';

describe('Layout', () => {
  it('given any page, when it opens, then the header links back to the homepage', () => {
    // Given
    const rovers = [anActiveRover()];

    // When
    renderApp({ rovers });

    // Then
    const home = screen.getByRole('link', { name: "Roy's corner of the universe" });
    expect(home.getAttribute('href')).toBe('https://royc1989.github.io/');
  });
});
