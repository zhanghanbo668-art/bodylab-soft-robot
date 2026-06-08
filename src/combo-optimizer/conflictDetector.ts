/**
 * Conflict Detector — finds pairwise incompatibilities between plants.
 *
 * Two plants conflict in a dimension when their ideal ranges have NO overlap.
 * Severity is proportional to the gap size relative to the combined range span.
 */
import type { PlantDetail, ConflictPair } from '@/types';

interface DimensionConfig {
  key: 'temperature' | 'humidity' | 'light';
  getMin: (p: PlantDetail) => number;
  getMax: (p: PlantDetail) => number;
  label: string;
}

const DIMENSIONS: DimensionConfig[] = [
  {
    key: 'temperature',
    getMin: (p) => p.temp_ideal_min_c,
    getMax: (p) => p.temp_ideal_max_c,
    label: '温度',
  },
  {
    key: 'humidity',
    getMin: (p) => p.humidity_ideal_min,
    getMax: (p) => p.humidity_ideal_max,
    label: '湿度',
  },
  {
    key: 'light',
    getMin: (p) => p.light_ideal_min_lux,
    getMax: (p) => p.light_ideal_max_lux,
    label: '光照',
  },
];

/**
 * Check if two ranges overlap and compute gap severity.
 */
function rangeConflict(
  aMin: number,
  aMax: number,
  bMin: number,
  bMax: number,
): { conflicts: boolean; severity: number } {
  const overlapMin = Math.max(aMin, bMin);
  const overlapMax = Math.min(aMax, bMax);

  if (overlapMin < overlapMax) {
    return { conflicts: false, severity: 0 };
  }

  // No overlap — compute gap severity
  const gap = overlapMin - overlapMax; // positive
  const unionSpan = Math.max(aMax, bMax) - Math.min(aMin, bMin);
  if (unionSpan <= 0) return { conflicts: false, severity: 0 };

  const severity = Math.min(1, gap / unionSpan);
  return { conflicts: true, severity };
}

/**
 * Generate human-readable conflict suggestion.
 */
function makeSuggestion(
  plantAName: string,
  plantBName: string,
  dimensions: string[],
): string {
  if (dimensions.length === 0) return '';
  const dimList = dimensions.join('、');
  return `${plantAName}与${plantBName}在${dimList}方面需求incompatible，建议分区域植或选择更兼容的品Combo。`;
}

/**
 * Detect all pairwise conflicts among selected plants.
 */
export function detectConflicts(plants: PlantDetail[]): ConflictPair[] {
  if (plants.length < 2) return [];

  const conflicts: ConflictPair[] = [];

  for (let i = 0; i < plants.length; i++) {
    for (let j = i + 1; j < plants.length; j++) {
      const a = plants[i];
      const b = plants[j];
      const conflictDims: ('temperature' | 'humidity' | 'light')[] = [];
      let maxSeverity = 0;

      for (const dim of DIMENSIONS) {
        const result = rangeConflict(
          dim.getMin(a),
          dim.getMax(a),
          dim.getMin(b),
          dim.getMax(b),
        );
        if (result.conflicts) {
          conflictDims.push(dim.key);
          maxSeverity = Math.max(maxSeverity, result.severity);
        }
      }

      if (conflictDims.length > 0) {
        conflicts.push({
          plantA: a.id,
          plantB: b.id,
          plantAName: a.name,
          plantBName: b.name,
          dimensions: conflictDims,
          severity: maxSeverity,
          suggestion: makeSuggestion(a.name, b.name, conflictDims),
        });
      }
    }
  }

  // Sort by severity descending
  conflicts.sort((a, b) => b.severity - a.severity);
  return conflicts;
}
