import { describe, expect, it } from 'vitest';
import { LANDMARKS_DATA } from '@/content/landmarks';
import { filterLandmarksByLayer, progressPercent } from './layers';

describe('story layers', () => {
  it('shows only landmarks in the selected layer without changing the source', () => {
    const originalCount = LANDMARKS_DATA.length;
    expect(filterLandmarksByLayer(LANDMARKS_DATA, 'co').every((place) => place.layer === 'co')).toBe(true);
    expect(filterLandmarksByLayer(LANDMARKS_DATA, 'a_au').every((place) => place.layer === 'a_au')).toBe(true);
    expect(filterLandmarksByLayer(LANDMARKS_DATA, 'nay').every((place) => place.layer === 'nay')).toBe(true);
    expect(LANDMARKS_DATA).toHaveLength(originalCount);
  });

  it('counts only distinct collected items that exist in the story', () => {
    expect(progressPercent(['a', 'a', 'missing'], ['a', 'b'])).toBe(50);
    expect(progressPercent([], [])).toBe(0);
  });
});
