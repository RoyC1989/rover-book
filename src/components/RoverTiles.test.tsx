import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { aRetiredRover, aSolSource, anActiveRover } from '../test/builders';
import { renderApp } from '../test/renderApp';

describe('Home page', () => {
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

  it('given an active rover, when the home page opens, then its tile shows the latest sol', async () => {
    // Given
    const rover = anActiveRover({ source: aSolSource({ latestSol: 4321 }) });

    // When
    renderApp({ rovers: [rover] });

    // Then
    expect(await screen.findByText('4,321')).toBeInTheDocument();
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
