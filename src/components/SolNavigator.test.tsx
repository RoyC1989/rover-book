import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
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
    expect(within(navigator).getByText('49')).toBeInTheDocument();
  });

  it('given sol 50, when the right arrow key is pressed, then sol 51 is shown', async () => {
    // Given
    const navigator = await openSol(50);

    // When
    await userEvent.keyboard('{ArrowRight}');

    // Then
    expect(within(navigator).getByText('51')).toBeInTheDocument();
  });

  it('given the latest sol, when it is shown, then next is disabled', async () => {
    // Given
    const navigator = await openSol(100, 100);

    // When
    const next = within(navigator).getByRole('button', { name: 'Next sol' });

    // Then
    expect(next).toBeDisabled();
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
