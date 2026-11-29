import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import type { SolPhotoSource } from '../api/types';
import { aPhoto, aPhotoPage, aSolSource, anActiveRover } from '../test/builders';
import { renderApp } from '../test/renderApp';

function currentSol() {
  const navigator = screen.getByRole('navigation', { name: 'Sol navigation' });
  return within(navigator).getByText(/^\d+$/).textContent;
}

describe('Active rover gallery', () => {
  it('given the latest sol is 100, when the rover page opens, then sol 100 is shown', async () => {
    // Given
    const rover = anActiveRover({ source: aSolSource({ latestSol: 100 }) });

    // When
    renderApp({ path: '/curiosity', rovers: [rover] });

    // Then
    await screen.findByRole('navigation', { name: 'Sol navigation' });
    expect(currentSol()).toBe('100');
  });

  it('given a sol past the latest sol, when it is opened, then the latest sol is shown', async () => {
    // Given
    const rover = anActiveRover({ source: aSolSource({ latestSol: 100 }) });

    // When
    renderApp({ path: '/curiosity/sol/999', rovers: [rover] });

    // Then
    await screen.findByRole('navigation', { name: 'Sol navigation' });
    expect(currentSol()).toBe('100');
  });

  it('given a sol with photos, when it is opened, then each photo is shown', async () => {
    // Given
    const page = aPhotoPage({ photos: [aPhoto({ id: 'a' }), aPhoto({ id: 'b' })] });
    const rover = anActiveRover({ source: aSolSource({ pages: { 0: page } }) });

    // When
    renderApp({ path: '/curiosity/sol/100', rovers: [rover] });

    // Then
    expect(await screen.findAllByRole('button', { name: /^Open / })).toHaveLength(2);
  });

  it('given a sol without photos, when it is opened, then an empty message is shown', async () => {
    // Given
    const rover = anActiveRover({
      source: aSolSource({ pages: { 0: aPhotoPage({ photos: [] }) } }),
    });

    // When
    renderApp({ path: '/curiosity/sol/100', rovers: [rover] });

    // Then
    expect(await screen.findByText('No photos were sent back on sol 100.')).toBeInTheDocument();
  });

  it('given NASA is unreachable, when the rover page opens, then an error with a retry button is shown', async () => {
    // Given
    const rover = anActiveRover({ source: aSolSource({ error: new Error('offline') }) });

    // When
    renderApp({ path: '/curiosity', rovers: [rover] });

    // Then
    const alert = await screen.findByRole('alert');
    expect(within(alert).getByRole('button', { name: 'Try again' })).toBeInTheDocument();
  });

  it('given loading photos failed once, when retry is clicked, then the photos are shown', async () => {
    // Given
    let calls = 0;
    const source: SolPhotoSource = {
      latestSol: async () => 100,
      photosOnSol: async () => {
        calls += 1;
        if (calls === 1) throw new Error('timeout');
        return aPhotoPage();
      },
    };
    renderApp({ path: '/curiosity/sol/100', rovers: [anActiveRover({ source })] });

    // When
    await userEvent.click(await screen.findByRole('button', { name: 'Try again' }));

    // Then
    expect(await screen.findByRole('button', { name: /^Open / })).toBeInTheDocument();
  });

  it('given a sol with more photos, when load more is clicked, then the next page is added', async () => {
    // Given
    const pages = {
      0: aPhotoPage({ photos: [aPhoto({ id: 'a' })], hasMore: true }),
      1: aPhotoPage({ photos: [aPhoto({ id: 'b' })], hasMore: false }),
    };
    renderApp({
      path: '/curiosity/sol/100',
      rovers: [anActiveRover({ source: aSolSource({ pages }) })],
    });

    // When
    await userEvent.click(await screen.findByRole('button', { name: 'Load more photos' }));

    // Then
    await screen.findAllByRole('button', { name: /^Open / });
    expect(await screen.findAllByRole('button', { name: /^Open / })).toHaveLength(2);
  });
});
