import { describe, expect, it } from 'vitest';
import { cameraFromTitle } from './mapping';

describe('cameraFromTitle', () => {
  it('given a title without a camera part, when mapped, then the instrument code is humanized', () => {
    // Given
    const title = 'Untitled';

    // When
    const camera = cameraFromTitle(title, 'FRONT_HAZCAM_LEFT_A');

    // Then
    expect(camera).toBe('Front hazcam left a');
  });
});
