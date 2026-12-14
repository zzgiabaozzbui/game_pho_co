import type { StoryLayer } from '@/content/landmarks';

export function filterLandmarksByLayer<T extends { layer: StoryLayer }>(landmarks: readonly T[], layer: StoryLayer): T[] {
  return landmarks.filter((landmark) => landmark.layer === layer);
}

export function progressPercent(collected: readonly string[], available: readonly string[]): number {
  if (!available.length) return 0;
  const valid = new Set(available);
  return Math.round(new Set(collected.filter((id) => valid.has(id))).size / valid.size * 100);
}
