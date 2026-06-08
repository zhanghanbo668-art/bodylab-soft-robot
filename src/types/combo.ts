/**
 * Plant Combo types — 植物搭配优化器类型定义
 *
 * Users select multiple plants → algorithm computes optimal integrated
 * environmental parameters via overlap analysis across all selected plants.
 */
import type { PlantDetail, PlantCategory } from './plant';

/** Single plant entry within a combo */
export interface ComboPlantEntry {
  plantId: string;
  addedAt: string; // ISO timestamp
}

/** User-saved plant combination */
export interface PlantCombo {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  plants: ComboPlantEntry[];
}

/** Range overlap result for a single environmental dimension */
export interface RangeOverlap {
  dimension: 'temperature' | 'humidity' | 'light';
  unit: string;
  /** Each plant's ideal range in this dimension */
  ranges: RangeEntry[];
  /** Intersection of all ranges (null = no universal overlap) */
  overlap: { min: number; max: number } | null;
  /** Compatibility score 0-1 for this dimension */
  score: number;
}

/** A single plant's range in one dimension */
export interface RangeEntry {
  plantId: string;
  plantName: string;
  min: number;
  max: number;
}

/** Conflict between two plants */
export interface ConflictPair {
  plantA: string;
  plantB: string;
  plantAName: string;
  plantBName: string;
  /** Which dimensions are incompatible */
  dimensions: ('temperature' | 'humidity' | 'light')[];
  /** Severity 0-1 (higher = more severe gap) */
  severity: number;
  /** Human-readable suggestion */
  suggestion: string;
}

/** Full algorithm output for a plant combination */
export interface ComboResult {
  /** Overall compatibility score 0-1 */
  overallScore: number;
  /** Per-dimension overlap details */
  dimensions: RangeOverlap[];
  /** Pairwise conflicts sorted by severity desc */
  conflicts: ConflictPair[];
  /** Computed optimal target parameters */
  recommendedTargets: ComboTarget;
  /** Number of plants in the combo */
  plantCount: number;
  /** ISO timestamp of computation */
  computedAt: string;
}

/** Recommended environmental target parameters → drive simulation */
export interface ComboTarget {
  tempC: number;
  tempRange: { min: number; max: number };
  humidity: number;
  humidityRange: { min: number; max: number };
  lightLux: number;
  lightRange: { min: number; max: number };
  /** Dominant plant category in the combo */
  dominantCategory: PlantCategory;
  /** Average watering interval in days */
  wateringIntervalDays: number;
  /** Average weekly water in ml */
  wateringMlPerWeek: number;
  /** Soil pH target range */
  soilPhRange: { min: number; max: number };
}

/** Preset combo templates */
export interface ComboTemplate {
  id: string;
  name: string;
  description: string;
  plantIds: string[];
}

/**
 * ModelTransformParams — plant combo → 3D model transform mapping.
 *
 * These parameters drive the GLB model's visual appearance:
 *   plant height → model Y-scale (vertical stretch)
 *   plant canopy width → airbag expansion + membrane XZ-scale
 *   growth habit → shape modifier bias
 *   temperature → membrane color + per-airbag pressure target
 */
export interface ModelTransformParams {
  /** Overall model Y-axis scale (0.3–3.0) — maps from avg plant height */
  heightScale: number;
  /** Overall model XZ-axis scale (0.3–2.0) — maps from avg canopy width */
  widthScale: number;
  /** Per-airbag expansion [0–1] — maps from width + growth habit */
  airbagExpansions: [number, number, number];
  /** Rod thickness multiplier (0.5–2.0) — maps from plant count / structural need */
  rodThickness: number;
  /** Membrane opacity (0.1–1.0) — more plants = more opaque (denser canopy) */
  membraneOpacity: number;
  /** Target temperature from combo — drives membrane color */
  targetTempC: number;
  /** Dominant growth habit — shapes the model */
  dominantHabit: 'upright' | 'bushy' | 'trailing' | 'climbing' | 'rosette' | 'clumping' | 'mixed';
  /** Plant count in the combo */
  plantCount: number;
  /** Individual plant heights & names for info overlay */
  plantHeights: { name: string; heightCm: number; widthCm: number }[];
  /** Whether a combo target is active */
  isActive: boolean;
}

/** Growth habit → shape modifier */
export interface HabitModifier {
  yBias: number;   // height adjustment (-0.5 to +0.5)
  xzBias: number;  // width adjustment (-0.3 to +0.3)
  label: string;
}
