import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { aPhoto, aPhotoPage, aSolSource, anActiveRover } from '../test/builders';
import { renderApp } from '../test/renderApp';

const navcamAndMastcam = aPhotoPage({
  photos: [aPhoto({ id: 'a', camera: 'Navcam' }), aPhoto({ id: 'b', camera: 'Mastcam' })],
});

function openSol(path: string) {
  const source = aSolSource({ latestSol: 200, pages: { 0: navcamAndMastcam } });
  renderApp({ path, rovers: [anActiveRover({ source })] });
  return screen.findByRole('navigation', { name: 'Cameras' });
}

describe('Camera filter', () => {
  it('given a sol with Navcam and Mastcam photos, when Mastcam is chosen, then only the Mastcam photo is shown', async () => {
    // Given
    const cameras = await openSol('/curiosity/sol/100');

    // When
    await userEvent.click(within(cameras).getByRole('link', { name: 'Mastcam' }));

    // Then
    expect(await screen.findByRole('button', { name: /^Open .*Mastcam/ })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Open .*Navcam/ })).not.toBeInTheDocument();
  });

  it('given the Mastcam filter, when next sol is clicked, then the filter stays on', async () => {
    // Given
    const cameras = await openSol('/curiosity/sol/100?camera=mastcam');

    // When
    await userEvent.click(screen.getByRole('button', { name: 'Next sol' }));

    // Then
    const navigator = screen.getByRole('navigation', { name: 'Sol navigation' });
    await within(navigator).findByText('101');
    expect(within(cameras).getByRole('link', { name: 'Mastcam' })).toHaveAttribute(
      'aria-current',
      'true',
    );
  });

  it('given an unknown camera in the URL, when the sol opens, then all cameras are shown', async () => {
    // When
    const cameras = await openSol('/curiosity/sol/100?camera=nope');

    // Then
    expect(within(cameras).getByRole('link', { name: 'All cameras' })).toHaveAttribute(
      'aria-current',
      'true',
    );
  });
});
