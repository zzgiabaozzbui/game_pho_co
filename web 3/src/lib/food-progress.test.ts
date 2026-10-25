import { describe, expect, it } from 'vitest';
import { currentFoods } from './food-progress';

describe('currentFoods', () => {
  it('drops saved dishes removed from the three-dish story', () => {
    expect(currentFoods(['pho_bo', 'bun_cha', 'cha_ca', 'ca_phe_trung']))
      .toEqual(['pho_bo', 'cha_ca', 'ca_phe_trung']);
  });
});
