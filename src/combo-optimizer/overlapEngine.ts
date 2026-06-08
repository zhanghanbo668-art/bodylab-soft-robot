/**
 * Overlap Engine — core interval overlap computation.
 *
 * For a given environmental dimension (temperature / humidity / light),
 * extracts each plant's ideal range and computes the intersection.
 *
 * Score logic:
 *   score = overlap_width / union_span
 * A score of 1.0 means all plants share the exact same range.
 * A score of 0.0 means no overlap exists (disjoint ranges).
 */
import type { PlantDetail, RangeEntry, RangeOverlap } from '@/types';

export interface Range {
  min: number;
  max: number;
}

/**
 * Compute intersection of N ranges.
 * Returns the overlap interval (or null if no universal overlap) and a 0-1 score.
 */
export function findOverlap(ranges: Range[]): {
  overlap: { min: number; max: number } | null;
  score: number;
} {
  if (ranges.length === 0) {
    return { overlap: null, score: 0 };
  }
  if (ranges.length === 1) {
    return { overlap: { min: ranges[0].min, max: ranges[0].max }, score: 1 };
  }

  let overlapMin = -Infinity;
  let overlapMax = Infinity;
  let unionMin = Infinity;
  let unionMax = -Infinity;

  for (const r of ranges) {
    overlapMin = Math.max(overlapMin, r.min);
    overlapMax = Math.min(overlapMax, r.max);
    unionMin = Math.min(unionMin, r.min);
    unionMax = Math.max(unionMax, r.max);
  }

  const unionSpan = unionMax - unionMin;
  if (unionSpan <= 0) {
    return { overlap: null, score: 0 };
  }

  if (overlapMin < overlapMax) {
    const overlapSpan = overlapMax - overlapMin;
    const score = Math.max(0, Math.min(1, overlapSpan / unionSpan));
    return { overlap: { min: overlapMin, max: overlapMax }, score };
  }

  // No overlap — compute gap-based penalty score
  const gap = overlapMin - overlapMax; // positive gap
  const score = Math.max(0, 1 - gap / unionSpan);
  return { overlap: null, score };
}

/**
 * Extract ideal ranges for a set of plants across a specific dimension.
 */
export function extractDimension(
  plants: PlantDetail[],
  dimension: RangeOverlap['dimension']
): RangeOverlap {
  let ranges: RangeEntry[];
  let unit: string;

  switch (dimension) {
    case 'temperature':
      ranges = plants.map((p) => ({
        plantId: p.id,
        plantName: p.name,
        min: p.temp_ideal_min_c,
        max: p.temp_ideal_max_c,
      }));
      unit = '°C';
      break;
    case 'humidity':
      ranges = plants.map((p) => ({
        plantId: p.id,
        plantName: p.name,
        min: p.humidity_ideal_min,
        max: p.humidity_ideal_max,
      }));
      unit = '%';
      break;
    case 'light':
      ranges = plants.map((p) => ({
        plantId: p.id,
        plantName: p.name,
        min: p.light_ideal_min_lux,
        max: p.light_ideal_max_lux,
      }));
      unit = 'lux';
      break;
  }

  const { overlap, score } = findOverlap(
    ranges.map((r) => ({ min: r.min, max: r.max }))
  );

  return { dimension, unit, ranges, overlap, score };
}

/**
 * Compute all three dimension overlaps for a set of plants.
 */
export function computeAllDimensions(plants: PlantDetail[]): RangeOverlap[] {
  return [
    extractDimension(plants, 'temperature'),
    extractDimension(plants, 'humidity'),
    extractDimension(plants, 'light'),
  ];
}
