import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { SolPhotoSource } from '../api/types';
import { aSolSource, anActiveRover } from '../test/builders';
import { renderApp } from '../test/renderApp';

async function openSol(sol: number, latestSol = 100) {
  const rover = anActiveRover({ source: aSolSource({ latestSol }) });
  renderApp({ path: `/curiosity/sol/${sol}`, rovers: [rover] });
  return screen.findByRole('navigation', { name: 'Sol navigation' });
}

describe('Sol navigation', () => {
  it('given sol 50, when previous is clicked, then sol 49 is shown', async () => {
    // Given
    const navigator = await openSol(50);

    // When
    await userEvent.click(within(navigator).getByRole('button', { name: 'Previous sol' }));

    // Then
    expect(await within(navigator).findByText('49')).toBeInTheDocument();
  });

  it('given sol 50, when the right arrow key is pressed, then sol 51 is shown', async () => {
    // Given
    const navigator = await openSol(50);

    // When
    await userEvent.keyboard('{ArrowRight}');

    // Then
    expect(await within(navigator).findByText('51')).toBeInTheDocument();
  });

  it('given the latest sol, when it is shown, then next is disabled', async () => {
    // Given
    const navigator = await openSol(100, 100);

    // When
    const next = within(navigator).getByRole('button', { name: 'Next sol' });

    // Then
    expect(next).toBeDisabled();
  });

  it('given Curiosity sol 4000, when it is shown, then its Earth date is shown', async () => {
    // Given / When
    const navigator = await openSol(4000, 5000);

    // Then
    expect(within(navigator).getByText('7 Nov 2023')).toBeInTheDocument();
  });

  it('given the next sol lookup is still running, when next is clicked, then the next button shows it is busy', async () => {
    // Given
    const source = { ...aSolSource(), adjacentSolWithPhotos: () => new Promise<null>(() => {}) };
    renderApp({ path: '/curiosity/sol/50', rovers: [anActiveRover({ source })] });
    const navigator = await screen.findByRole('navigation', { name: 'Sol navigation' });

    // When
    await userEvent.click(within(navigator).getByRole('button', { name: 'Next sol' }));

    // Then
    expect(within(navigator).getByRole('button', { name: 'Next sol' })).toHaveAttribute(
      'aria-busy',
      'true',
    );
  });

  it('given sol 50 is open, when a moment passes, then the next sol with photos is loaded in the background', async () => {
    // Given
    const fake = aSolSource({ emptySols: [51, 52] });
    const photosOnSol = vi.fn<SolPhotoSource['photosOnSol']>(fake.photosOnSol);
    renderApp({
      path: '/curiosity/sol/50',
      rovers: [anActiveRover({ source: { ...fake, photosOnSol } })],
    });

    // When / Then
    await waitFor(() => expect(photosOnSol).toHaveBeenCalledWith(53, 0, undefined, undefined), {
      timeout: 3000,
    });
  });

  it('given sol 50, when sol 7 is entered in jump to sol, then sol 7 is shown', async () => {
    // Given
    const navigator = await openSol(50);

    // When
    await userEvent.type(within(navigator).getByLabelText('Jump to sol'), '7');
    await userEvent.click(within(navigator).getByRole('button', { name: 'Go' }));

    // Then
    expect(within(navigator).getByText('7')).toBeInTheDocument();
  });
});

async function openSolWithEmptyNeighbours() {
  const rover = anActiveRover({
    source: aSolSource({ latestSol: 100, emptySols: [51, 52, 53] }),
  });
  renderApp({ path: '/curiosity/sol/50', rovers: [rover] });
  return screen.findByRole('navigation', { name: 'Sol navigation' });
}

describe('Sol navigation over sols without photos', () => {
  it('given sols 51–53 have no photos, when next is clicked, then sol 54 is shown', async () => {
    // Given
    const navigator = await openSolWithEmptyNeighbours();

    // When
    await userEvent.click(within(navigator).getByRole('button', { name: 'Next sol' }));

    // Then
    expect(await within(navigator).findByText('54')).toBeInTheDocument();
  });

  it('given sols 51–53 have no photos, when next is clicked, then a note says they were skipped', async () => {
    // Given
    const navigator = await openSolWithEmptyNeighbours();

    // When
    await userEvent.click(within(navigator).getByRole('button', { name: 'Next sol' }));

    // Then
    expect(await screen.findByText(/Skipped sols 51–53/)).toBeInTheDocument();
  });

  it('given the next sol has photos, when next is clicked, then no skipped note is shown', async () => {
    // Given
    const navigator = await openSol(50);

    // When
    await userEvent.click(within(navigator).getByRole('button', { name: 'Next sol' }));

    // Then
    await within(navigator).findByText('51');
    expect(screen.queryByText(/Skipped/)).not.toBeInTheDocument();
  });

  it('given the lookup fails, when next is clicked, then the next sol is shown anyway', async () => {
    // Given
    const source = {
      ...aSolSource(),
      adjacentSolWithPhotos: async () => Promise.reject(new Error('offline')),
    };
    renderApp({ path: '/curiosity/sol/50', rovers: [anActiveRover({ source })] });
    const navigator = await screen.findByRole('navigation', { name: 'Sol navigation' });

    // When
    await userEvent.click(within(navigator).getByRole('button', { name: 'Next sol' }));

    // Then
    expect(await within(navigator).findByText('51')).toBeInTheDocument();
  });
});
