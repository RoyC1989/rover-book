import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { aCuratedSource, aPhoto, aPhotoPage, aRetiredRover, anActiveRover } from '../test/builders';
import { renderApp } from '../test/renderApp';

describe('Rover page', () => {
  it('given a retired rover, when its page opens, then its curated photos are shown', async () => {
    // Given
    const source = aCuratedSource({
      0: aPhotoPage({ photos: [aPhoto({ sol: null, title: 'Spirit on Husband Hill' })] }),
    });
    const rover = aRetiredRover({ source });

    // When
    renderApp({ path: '/spirit', rovers: [rover] });

    // Then
    expect(
      await screen.findByRole('button', { name: 'Open Spirit: Spirit on Husband Hill' }),
    ).toBeInTheDocument();
  });

  it('given an unknown rover, when its page opens, then a not-found message is shown', () => {
    // Given
    const rovers = [anActiveRover()];

    // When
    renderApp({ path: '/sojourner', rovers });

    // Then
    expect(screen.getByText(/nothing here/)).toBeInTheDocument();
  });
});
