/**
 * Compatibility Engine — computes the full ComboResult for a plant set.
 *
 * Algorithm:
 * 1. Extract ideal ranges for temp / humidity / light
 * 2. Compute overlap scores per dimension
 * 3. Detect pairwise conflicts
 * 4. Derive recommended target values (center of overlap where possible,
 *    weighted compromise where not)
 * 5. Calculate overall compatibility score
 */
import type { PlantDetail, ComboResult, ComboTarget, RangeOverlap } from '@/types';
import { computeAllDimensions } from './overlapEngine';
import { detectConflicts } from './conflictDetector';

/** Dimension weights for overall score computation */
const WEIGHTS = {
  temperature: 0.40,
  humidity: 0.25,
  light: 0.35,
};

/**
 * Derive recommended target values from dimension overlaps.
 *
 * Strategy:
 * - Has overlap → use center of overlap range
 * - No overlap → use weighted average center, weighted by human_friendly_score
 * - Single plant → use its ideal center
 */
export function deriveTargets(
  dimensions: RangeOverlap[],
  plants: PlantDetail[],
): ComboTarget {
  const dimMap = new Map(dimensions.map((d) => [d.dimension, d]));

  function resolve(
    dim: RangeOverlap['dimension'],
  ): { center: number; range: { min: number; max: number } } {
    const d = dimMap.get(dim);
    if (!d || d.ranges.length === 0) {
      return { center: 0, range: { min: 0, max: 0 } };
    }

    if (d.overlap) {
      // Happy path: direct center of overlap
      return {
        center: Math.round(((d.overlap.min + d.overlap.max) / 2) * 10) / 10,
        range: { min: d.overlap.min, max: d.overlap.max },
      };
    }

    // No overlap → weighted compromise
    // Higher human_friendly_score → more influence on target
    const totalWeight = plants.reduce(
      (sum, p) => sum + (p.human_friendly_score || 50),
      0,
    );
    if (totalWeight === 0) {
      const avg =
        d.ranges.reduce((s, r) => s + (r.min + r.max) / 2, 0) /
        d.ranges.length;
      return { center: Math.round(avg * 10) / 10, range: { min: avg - 5, max: avg + 5 } };
    }

    let weightedCenter = 0;
    let rangeMin = Infinity;
    let rangeMax = -Infinity;

    for (const r of d.ranges) {
      const plant = plants.find((p) => p.id === r.plantId);
      const weight = (plant?.human_friendly_score || 50) / totalWeight;
      const center = (r.min + r.max) / 2;
      weightedCenter += center * weight;
      rangeMin = Math.min(rangeMin, r.min);
      rangeMax = Math.max(rangeMax, r.max);
    }

    return {
      center: Math.round(weightedCenter * 10) / 10,
      range: { min: rangeMin, max: rangeMax },
    };
  }

  const temp = resolve('temperature');
  const humidity = resolve('humidity');
  const light = resolve('light');

  // Watering: average across plants
  const wateringDays =
    plants.reduce((s, p) => {
      const avg =
        (p.watering_frequency_days_min + p.watering_frequency_days_max) / 2;
      return s + avg;
    }, 0) / plants.length;

  const wateringMl =
    plants.reduce((s, p) => {
      const avg =
        (p.watering_ml_per_week_min + p.watering_ml_per_week_max) / 2;
      return s + avg;
    }, 0) / plants.length;

  // Soil pH: overlap of all plants
  let phMin = -Infinity;
  let phMax = Infinity;
  for (const p of plants) {
    phMin = Math.max(phMin, p.soil_ph_min);
    phMax = Math.min(phMax, p.soil_ph_max);
  }
  if (phMin > phMax) {
    // No pH overlap — use average
    phMin =
      plants.reduce((s, p) => s + p.soil_ph_min, 0) / plants.length;
    phMax =
      plants.reduce((s, p) => s + p.soil_ph_max, 0) / plants.length;
  }

  // Dominant category
  const catCount = new Map<string, number>();
  for (const p of plants) {
    catCount.set(p.category, (catCount.get(p.category) || 0) + 1);
  }
  let dominantCategory = plants[0]?.category || 'indoor';
  let maxCount = 0;
  for (const [cat, count] of catCount) {
    if (count > maxCount) {
      maxCount = count;
      dominantCategory = cat as ComboTarget['dominantCategory'];
    }
  }

  return {
    tempC: temp.center,
    tempRange: temp.range,
    humidity: Math.round(humidity.center),
    humidityRange: humidity.range,
    lightLux: Math.round(light.center),
    lightRange: light.range,
    dominantCategory,
    wateringIntervalDays: Math.round(wateringDays),
    wateringMlPerWeek: Math.round(wateringMl),
    soilPhRange: {
      min: Math.round(phMin * 10) / 10,
      max: Math.round(phMax * 10) / 10,
    },
  };
}

/**
 * Compute full compatibility result for a set of plants.
 */
export function computeCompatibility(plants: PlantDetail[]): ComboResult {
  const dimensions = computeAllDimensions(plants);
  const conflicts = detectConflicts(plants);
  const recommendedTargets = deriveTargets(dimensions, plants);

  // Overall score = weighted average of dimension scores,
  // penalized by conflicts
  let dimScore = 0;
  for (const d of dimensions) {
    const w = WEIGHTS[d.dimension] || 0.33;
    dimScore += d.score * w;
  }

  // Conflict penalty: each conflict reduces score proportionally
  const conflictPenalty =
    plants.length > 1
      ? conflicts.reduce((sum, c) => sum + c.severity * 0.15, 0)
      : 0;

  const overallScore = Math.max(0, Math.min(1, dimScore - conflictPenalty));

  return {
    overallScore,
    dimensions,
    conflicts,
    recommendedTargets,
    plantCount: plants.length,
    computedAt: new Date().toISOString(),
  };
}
