import { FOODS_DATA } from '@/content/foods';

const currentFoodIds = new Set(FOODS_DATA.map((food) => food.id));

export function currentFoods(savedIds: string[]): string[] {
  return savedIds.filter((id) => currentFoodIds.has(id));
}
