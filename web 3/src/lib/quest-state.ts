import { TOKENS } from '@/content/story';

const tokenIds = new Set<string>(TOKENS.map((token) => token.id));

export function currentTokens(saved: readonly string[]): string[] {
  return [...new Set(saved.filter((id) => tokenIds.has(id)))];
}

export function addToken(collected: readonly string[], id: string): string[] {
  return currentTokens([...collected, id]);
}
