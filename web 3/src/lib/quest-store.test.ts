import { describe, expect, it } from 'vitest';
import { addToken, currentTokens } from './quest-state';

describe('quest token state', () => {
  it('keeps saved tokens from the previous game and rejects unknown IDs', () => {
    expect(currentTokens(['token_pho_co', 'unknown', 'token_pho_co'])).toEqual(['token_pho_co']);
  });

  it('adds a token once', () => {
    const collected = addToken(['token_pho_co'], 'token_xich_lo');
    expect(collected).toEqual(['token_pho_co', 'token_xich_lo']);
    expect(addToken(collected, 'token_xich_lo')).toEqual(collected);
  });
});
