/**
 * Plant Database — 150+ species with detailed environmental parameters.
 *
 * Data sources:
 *   - RHS (Royal Horticultural Society) plant guides
 *   - Missouri Botanical Garden plant finder
 *   - Pennisi (2020) indoor plants IoT dataset
 *   - Wikipedia houseplant care articles
 *   - University extension services (IFAS, UC Davis)
 *
 * Categories: indoor, flowering, fern, succulent, tropical, herb, palm, aquatic
 */

import type { PlantDetail } from '@/types/plant';
import { INDOOR_PLANTS } from './plants_indoor';
import { SPECIALTY_PLANTS } from './plants_specialty';

/** Combined 150+ plant database */
export const BUILT_IN_PLANTS: PlantDetail[] = [
  ...INDOOR_PLANTS,
  ...SPECIALTY_PLANTS,
];

/** Search plants by name (Chinese or English) or scientific name */
export function searchPlants(query: string): PlantDetail[] {
  const q = query.toLowerCase();
  return BUILT_IN_PLANTS.filter(
    (p) =>
      p.name.includes(q) ||
      p.name_en.toLowerCase().includes(q) ||
      p.scientific_name.toLowerCase().includes(q) ||
      p.family.toLowerCase().includes(q)
  );
}

/** Filter plants by category */
export function getPlantsByCategory(category: string): PlantDetail[] {
  return BUILT_IN_PLANTS.filter((p) => p.category === category);
}

/** Get all unique categories */
export function getCategories(): string[] {
  return [...new Set(BUILT_IN_PLANTS.map((p) => p.category))];
}

/** Get plants suitable for human-plant shared spaces (score >= 70) */
export function getHumanFriendlyPlants(): PlantDetail[] {
  return BUILT_IN_PLANTS.filter((p) => p.human_friendly_score >= 70).sort(
    (a, b) => b.human_friendly_score - a.human_friendly_score
  );
}
