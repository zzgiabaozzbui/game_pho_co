import { describe, expect, it } from 'vitest';
import { isNightSection } from './story-progress';

describe('isNightSection', () => {
  it('switches at S5 and returns to day above it', () => {
    expect([0, 1, 2, 3, 4, 5].map(isNightSection))
      .toEqual([false, false, false, false, true, true]);
  });
});
