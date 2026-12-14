import { describe, expect, it } from 'vitest';
import { currentFoods } from './food-progress';

describe('currentFoods', () => {
  it('drops saved stops that are no longer on the itinerary', () => {
    expect(currentFoods(['pho_bo', 'bun_cha', 'cha_ca', 'ca_phe_trung', 'ca_phe_dinh']))
      .toEqual(['bun_cha', 'ca_phe_trung', 'ca_phe_dinh']);
  });
});
