import { fireEvent, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { aPhoto, aPhotoPage, aSolSource, anActiveRover } from '../test/builders';
import { renderApp } from '../test/renderApp';

async function openFirstPhotoOfTwo() {
  const page = aPhotoPage({
    photos: [aPhoto({ id: 'a', camera: 'Navcam' }), aPhoto({ id: 'b', camera: 'Mastcam' })],
  });
  // latestSol 200, so the sol navigation could step forward if it (wrongly) saw the arrow keys
  const source = aSolSource({ latestSol: 200, pages: { 0: page } });
  renderApp({ path: '/curiosity/sol/100', rovers: [anActiveRover({ source })] });
  const [first] = await screen.findAllByRole('button', { name: /^Open / });
  await userEvent.click(first!);
  return screen.getByRole('dialog');
}

function swipe(
  element: HTMLElement,
  { fromX, toX, toY = 100 }: { fromX: number; toX: number; toY?: number },
) {
  fireEvent.touchStart(element, { touches: [{ clientX: fromX, clientY: 100 }] });
  fireEvent.touchEnd(element, { changedTouches: [{ clientX: toX, clientY: toY }] });
}

describe('Photo viewer', () => {
  it('given a sol with photos, when a photo is clicked, then the viewer shows its camera', async () => {
    // Given / When
    const viewer = await openFirstPhotoOfTwo();

    // Then
    expect(within(viewer).getByText('Navcam')).toBeInTheDocument();
  });

  it('given the viewer is open, when the right arrow key is pressed, then the next photo is shown', async () => {
    // Given
    const viewer = await openFirstPhotoOfTwo();

    // When
    await userEvent.keyboard('{ArrowRight}');

    // Then
    expect(within(viewer).getByText('Mastcam')).toBeInTheDocument();
  });

  it('given the viewer is open, when the photo is swiped to the left, then the next photo is shown', async () => {
    // Given
    const viewer = await openFirstPhotoOfTwo();

    // When
    swipe(viewer, { fromX: 300, toX: 100 });

    // Then
    expect(within(viewer).getByText('Mastcam')).toBeInTheDocument();
  });

  it('given the viewer is open, when the photo is dragged mostly downwards, then the photo stays', async () => {
    // Given
    const viewer = await openFirstPhotoOfTwo();

    // When
    swipe(viewer, { fromX: 300, toX: 200, toY: 400 });

    // Then
    expect(within(viewer).getByText('Navcam')).toBeInTheDocument();
  });

  it('given the viewer is open, when the right arrow key is pressed, then the sol stays the same', async () => {
    // Given
    await openFirstPhotoOfTwo();

    // When
    await userEvent.keyboard('{ArrowRight}');

    // Then
    const navigator = screen.getByRole('navigation', { name: 'Sol navigation', hidden: true });
    expect(within(navigator).getByText('100')).toBeInTheDocument();
  });

  it('given the last loaded photo is open and more exist, when next photo is clicked, then the next page is shown', async () => {
    // Given
    const pages = {
      0: aPhotoPage({ photos: [aPhoto({ id: 'a', camera: 'Navcam' })], hasMore: true }),
      1: aPhotoPage({ photos: [aPhoto({ id: 'b', camera: 'Mastcam' })] }),
    };
    const source = aSolSource({ pages });
    renderApp({ path: '/curiosity/sol/100', rovers: [anActiveRover({ source })] });
    await userEvent.click(await screen.findByRole('button', { name: /^Open / }));
    const viewer = screen.getByRole('dialog');

    // When
    await userEvent.click(within(viewer).getByRole('button', { name: 'Next photo' }));

    // Then
    expect(await within(viewer).findByText('Mastcam')).toBeInTheDocument();
  });

  it('given the last photo is open and no more exist, when the viewer opens, then next photo is disabled', async () => {
    // Given
    const source = aSolSource({ pages: { 0: aPhotoPage({ hasMore: false }) } });
    renderApp({ path: '/curiosity/sol/100', rovers: [anActiveRover({ source })] });

    // When
    await userEvent.click(await screen.findByRole('button', { name: /^Open / }));

    // Then
    const viewer = screen.getByRole('dialog');
    expect(within(viewer).getByRole('button', { name: 'Next photo' })).toBeDisabled();
  });

  it('given a photo, when the viewer opens, then the close button has focus', async () => {
    // Given / When
    const viewer = await openFirstPhotoOfTwo();

    // Then
    expect(within(viewer).getByRole('button', { name: 'Close' })).toHaveFocus();
  });

  it('given the viewer is open, when close is clicked, then the viewer is gone', async () => {
    // Given
    const viewer = await openFirstPhotoOfTwo();

    // When
    await userEvent.click(within(viewer).getByRole('button', { name: 'Close' }));

    // Then
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('given a link to the second photo, when the sol opens, then the viewer shows it', async () => {
    // Given
    const page = aPhotoPage({
      photos: [aPhoto({ id: 'a', camera: 'Navcam' }), aPhoto({ id: 'b', camera: 'Mastcam' })],
    });
    const source = aSolSource({ pages: { 0: page } });

    // When
    renderApp({ path: '/curiosity/sol/100?photo=b', rovers: [anActiveRover({ source })] });

    // Then
    const viewer = await screen.findByRole('dialog');
    expect(within(viewer).getByText('Mastcam')).toBeInTheDocument();
  });

  it('given a link to a photo on the second page, when the sol opens, then the viewer shows it', async () => {
    // Given
    const pages = {
      0: aPhotoPage({ photos: [aPhoto({ id: 'a', camera: 'Navcam' })], hasMore: true }),
      1: aPhotoPage({ photos: [aPhoto({ id: 'b', camera: 'Mastcam' })] }),
    };

    // When
    renderApp({
      path: '/curiosity/sol/100?photo=b',
      rovers: [anActiveRover({ source: aSolSource({ pages }) })],
    });

    // Then
    const viewer = await screen.findByRole('dialog');
    expect(within(viewer).getByText('Mastcam')).toBeInTheDocument();
  });

  it('given a viewer opened from a link, when close is clicked, then the viewer is gone', async () => {
    // Given
    renderApp({ path: '/curiosity/sol/100?photo=photo-1', rovers: [anActiveRover()] });
    const viewer = await screen.findByRole('dialog');

    // When
    await userEvent.click(within(viewer).getByRole('button', { name: 'Close' }));

    // Then
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('given a browser without a share sheet, when share is clicked, then the link is copied', async () => {
    // Given
    const user = userEvent.setup(); // provides a fake clipboard
    const viewer = await openFirstPhotoOfTwo();

    // When
    await user.click(within(viewer).getByRole('button', { name: 'Share' }));

    // Then
    expect(await within(viewer).findByRole('button', { name: 'Link copied' })).toBeInTheDocument();
  });
});
