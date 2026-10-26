import { describe, expect, it } from 'vitest';
import { isNightSection, nightModeAfterSectionChange } from './story-progress';

describe('isNightSection', () => {
  it('switches at S5 and returns to day above it', () => {
    expect([0, 1, 2, 3, 4, 5].map(isNightSection))
      .toEqual([false, false, false, false, true, true]);
  });
});

describe('manual day/night override', () => {
  it('keeps a manual night choice while moving through S1–S4', () => {
    let mode = true;
    for (let section = 1; section <= 3; section += 1) {
      mode = nightModeAfterSectionChange(mode, section - 1, section);
      expect(mode).toBe(true);
    }
  });

  it('keeps a manual day choice within S5–S6 and resets at zone boundaries', () => {
    expect(nightModeAfterSectionChange(false, 4, 5)).toBe(false);
    expect(nightModeAfterSectionChange(false, 5, 3)).toBe(false);
    expect(nightModeAfterSectionChange(false, 3, 4)).toBe(true);
  });
});
