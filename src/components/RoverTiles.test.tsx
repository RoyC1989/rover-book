import { screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { aRetiredRover, aSolSource, aTraverseSource, anActiveRover } from '../test/builders';
import { renderApp } from '../test/renderApp';

describe('Home page', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('given the rovers, when the home page opens, then each rover links to its gallery', () => {
    // Given
    const rovers = [
      anActiveRover({ id: 'curiosity', name: 'Curiosity' }),
      aRetiredRover({ id: 'spirit', name: 'Spirit' }),
    ];

    // When
    renderApp({ rovers });

    // Then
    const hrefs = screen
      .getAllByRole('link', { name: /Curiosity|Spirit/ })
      .map((link) => link.getAttribute('href'));
    expect(hrefs).toEqual(['/curiosity', '/spirit']);
  });

  it('given photos of sol 4321 arrived 3 hours ago, when the home page opens, then the tile shows both', async () => {
    // Given
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime('2026-11-29T15:00:00Z');
    const source = aSolSource({ latestSol: 4321, receivedAt: '2026-11-29T12:00:00Z' });

    // When
    renderApp({ rovers: [anActiveRover({ source })] });

    // Then
    expect(await screen.findByText('sol 4,321 · 3 hours ago')).toBeInTheDocument();
  });

  it('given a moment NASA stamped Curiosity sol 5088 at 11:55, when the home page opens, then the tile shows that Mars time', () => {
    // Given
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime('2026-11-28T23:05:47Z');

    // When
    renderApp({ rovers: [anActiveRover({ solZero: '2012-08-05T13:50:00Z' })] });

    // Then
    expect(screen.getByText('sol 5,088, 11:55')).toBeInTheDocument();
  });

  it('given the rover has driven 38.67 km, when the home page opens, then the tile shows 38.7 km', async () => {
    // Given
    const rover = anActiveRover({ traverse: aTraverseSource({ distanceKm: 38.67 }) });

    // When
    renderApp({ rovers: [rover] });

    // Then
    expect(await screen.findByText('38.7 km')).toBeInTheDocument();
  });

  it('given a retired rover, when the home page opens, then its tile says the mission ended', () => {
    // Given
    const rover = aRetiredRover({ missionEnded: '2011-05-25' });

    // When
    renderApp({ rovers: [rover] });

    // Then
    expect(screen.getByText('25 May 2011')).toBeInTheDocument();
  });
});
