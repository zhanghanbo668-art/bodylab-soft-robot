/**
 * PlantModelMapper — maps plant combo physical dimensions → 3D model transforms.
 *
 * ## Mapping Principles
 *
 * ### Height → Y-Scale
 * Plant height (cm) maps to model vertical scale factor.
 * Reference: typical houseplant 10-200cm → model Y-scale 0.5-2.5
 * Clamped to [0.3, 3.0] for safety.
 *
 * ### Canopy Width → XZ-Scale + Airbag Expansion
 * Plant spread/width (cm) maps to model horizontal scale + per-airbag bulge.
 * Reference: 10-150cm canopy → XZ-scale 0.3-1.5, airbag expansion 0.1-1.0
 *
 * ### Growth Habit → Shape Modifier
 * Each plant's growth_habit biases height/width:
 *   upright/tall → +Y, -XZ
 *   bushy → -Y, +XZ
 *   trailing → -Y, +XZ (bottom heavy)
 *   climbing → +Y, -XZ (tall & thin)
 *   rosette → -Y, +XZ (wide & flat)
 *   clumping → neutral
 *
 * ### Temperature → Color + Pressure Target
 * targetTemp drives membraneColor (blue=cool, red=warm)
 * tempError drives airbag pressure bias (already in dataGenerator)
 *
 * ### Plant Count → Membrane Density
 * More plants → more opaque membrane (dense canopy)
 * Rod thicker to support more weight
 */
import type { PlantDetail, ModelTransformParams, HabitModifier } from '@/types';

// ── Growth habit modifiers ──
export const HABIT_MODIFIERS: Record<string, HabitModifier> = {
  upright:   { yBias: +0.15, xzBias: -0.10, label: '直立' },
  bushy:     { yBias: -0.10, xzBias: +0.20, label: '丛生' },
  trailing:  { yBias: -0.15, xzBias: +0.15, label: '垂吊' },
  climbing:  { yBias: +0.25, xzBias: -0.15, label: '攀援' },
  rosette:   { yBias: -0.20, xzBias: +0.25, label: '莲座' },
  clumping:  { yBias: +0.05, xzBias: +0.08, label: '丛簇' },
};

// ── Reference ranges ──
const PLANT_HEIGHT_MIN = 10;   // cm (smallest typical houseplant)
const PLANT_HEIGHT_MAX = 200;  // cm (largest typical indoor plant)
const PLANT_WIDTH_MIN = 10;    // cm
const PLANT_WIDTH_MAX = 150;   // cm
const MODEL_SCALE_Y_MIN = 0.4;
const MODEL_SCALE_Y_MAX = 2.8;
const MODEL_SCALE_XZ_MIN = 0.3;
const MODEL_SCALE_XZ_MAX = 1.8;
const AIRBAG_EXPANSION_MIN = 0.1;
const AIRBAG_EXPANSION_MAX = 1.0;
const ROD_THICKNESS_MIN = 0.5;
const ROD_THICKNESS_MAX = 2.0;
const MEMBRANE_OPACITY_MIN = 0.15;
const MEMBRANE_OPACITY_MAX = 0.95;

/** Linear interpolation with clamp */
function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * Math.max(0, Math.min(1, t));
}

/** Map value from [inMin, inMax] to [outMin, outMax], clamped */
function mapRange(
  value: number,
  inMin: number,
  inMax: number,
  outMin: number,
  outMax: number,
): number {
  const t = (value - inMin) / (inMax - inMin);
  return lerp(outMin, outMax, t);
}

/** Weighted average, weights from human_friendly_score */
function weightedAvg(values: number[], weights: number[]): number {
  const totalWeight = weights.reduce((s, w) => s + w, 0);
  if (totalWeight === 0) return values.reduce((s, v) => s + v, 0) / values.length;
  return values.reduce((s, v, i) => s + v * (weights[i] ?? 1), 0) / totalWeight;
}

// ── Public API ──

/**
 * Compute the effective height of a plant combo (weighted average of max heights).
 */
export function computeEffectiveHeight(plants: PlantDetail[]): number {
  if (plants.length === 0) return 30;
  const heights = plants.map((p) => (p.height_min_cm + p.height_max_cm) / 2);
  const weights = plants.map((p) => p.human_friendly_score);
  return weightedAvg(heights, weights);
}

/**
 * Compute the effective canopy width of a plant combo.
 */
export function computeEffectiveWidth(plants: PlantDetail[]): number {
  if (plants.length === 0) return 30;
  const widths = plants.map((p) => (p.width_min_cm + p.width_max_cm) / 2);
  const weights = plants.map((p) => p.human_friendly_score);
  return weightedAvg(widths, weights);
}

/**
 * Determine the dominant growth habit from a set of plants.
 */
export function computeDominantHabit(
  plants: PlantDetail[],
): ModelTransformParams['dominantHabit'] {
  if (plants.length === 0) return 'upright';

  const habitCount = new Map<string, number>();
  for (const p of plants) {
    habitCount.set(p.growth_habit, (habitCount.get(p.growth_habit) || 0) + 1);
  }
  let dominant = 'upright';
  let maxCount = 0;
  for (const [habit, count] of habitCount) {
    if (count > maxCount) { maxCount = count; dominant = habit; }
  }
  // If tie or nearly even, mark as mixed
  if (maxCount <= plants.length / 3 + 1 && plants.length > 2) {
    return 'mixed';
  }
  return dominant as ModelTransformParams['dominantHabit'];
}

/**
 * Compute habit modifier. For mixed combos, average all habits.
 */
export function computeHabitModifier(plants: PlantDetail[]): HabitModifier {
  if (plants.length === 0) return HABIT_MODIFIERS.upright;

  let yBias = 0;
  let xzBias = 0;
  for (const p of plants) {
    const mod = HABIT_MODIFIERS[p.growth_habit] || HABIT_MODIFIERS.upright;
    yBias += mod.yBias;
    xzBias += mod.xzBias;
  }
  yBias /= plants.length;
  xzBias /= plants.length;
  // Clamp
  yBias = Math.max(-0.3, Math.min(0.3, yBias));
  xzBias = Math.max(-0.2, Math.min(0.2, xzBias));
  return { yBias, xzBias, label: '混合' };
}

/**
 * Main entry point — compute full ModelTransformParams from a plant combo.
 *
 * @param plants - Selected plants in the combo
 * @param comboTargetTemp - Target temperature from ComboTarget (or null)
 * @param isActive - Whether the combo target is active
 */
export function computeModelTransform(
  plants: PlantDetail[],
  comboTargetTemp: number | null,
  isActive: boolean,
): ModelTransformParams {
  const plantCount = plants.length;

  if (plantCount === 0) {
    return {
      heightScale: 1.0,
      widthScale: 1.0,
      airbagExpansions: [0.2, 0.2, 0.2],
      rodThickness: 1.0,
      membraneOpacity: 0.3,
      targetTempC: 22,
      dominantHabit: 'upright',
      plantCount: 0,
      plantHeights: [],
      isActive: false,
    };
  }

  // 1. Height → Y-scale
  const effHeight = computeEffectiveHeight(plants);
  const heightScale = mapRange(
    effHeight, PLANT_HEIGHT_MIN, PLANT_HEIGHT_MAX,
    MODEL_SCALE_Y_MIN, MODEL_SCALE_Y_MAX,
  );

  // 2. Width → XZ-scale
  const effWidth = computeEffectiveWidth(plants);
  const baseWidthScale = mapRange(
    effWidth, PLANT_WIDTH_MIN, PLANT_WIDTH_MAX,
    MODEL_SCALE_XZ_MIN, MODEL_SCALE_XZ_MAX,
  );

  // 3. Growth habit → shape modifier
  const dominantHabit = computeDominantHabit(plants);
  const habitMod = computeHabitModifier(plants);

  // Apply habit bias
  const widthScale = Math.max(0.2, Math.min(2.5, baseWidthScale + habitMod.xzBias));
  const finalHeightScale = Math.max(0.25, Math.min(3.5, heightScale + habitMod.yBias));

  // 4. Airbag expansion — base from width, per-airbag variation from habit
  const baseExpansion = mapRange(
    effWidth, PLANT_WIDTH_MIN, PLANT_WIDTH_MAX,
    AIRBAG_EXPANSION_MIN, AIRBAG_EXPANSION_MAX,
  );
  // 3 airbags get slight variations based on habit
  const airbagExpansions: [number, number, number] = [
    Math.min(1, baseExpansion + (habitMod.xzBias > 0 ? 0.1 : -0.05)),
    baseExpansion,
    Math.min(1, baseExpansion + (habitMod.xzBias > 0 ? 0.05 : -0.1)),
  ];

  // 5. Rod thickness — more plants → thicker rod (more structural need)
  const rodThickness = mapRange(plantCount, 1, 8, ROD_THICKNESS_MIN, ROD_THICKNESS_MAX);

  // 6. Membrane opacity — more plants → denser canopy
  const membraneOpacity = mapRange(plantCount, 1, 10, MEMBRANE_OPACITY_MIN, MEMBRANE_OPACITY_MAX);

  // 7. Target temperature
  const targetTempC = comboTargetTemp ?? 22;

  // 8. Plant heights for info overlay
  const plantHeights = plants.map((p) => ({
    name: p.name,
    heightCm: Math.round((p.height_min_cm + p.height_max_cm) / 2),
    widthCm: Math.round((p.width_min_cm + p.width_max_cm) / 2),
  }));

  return {
    heightScale: Math.round(finalHeightScale * 100) / 100,
    widthScale: Math.round(widthScale * 100) / 100,
    airbagExpansions,
    rodThickness: Math.round(rodThickness * 100) / 100,
    membraneOpacity: Math.round(membraneOpacity * 100) / 100,
    targetTempC,
    dominantHabit,
    plantCount,
    plantHeights,
    isActive,
  };
}

/**
 * Temperature → membrane color mapping.
 * Cool (15°C) → blue, Warm (30°C) → red, midpoint (22°C) → green.
 */
export function tempToMembraneColor(tempC: number): { r: number; g: number; b: number } {
  const t = Math.max(0, Math.min(1, (tempC - 15) / 15)); // 0=15°C, 1=30°C
  // HSL: hue from 240°(blue) through 120°(green) to 0°(red)
  const hue = (240 - t * 240) / 360; // in [0, 0.667]
  // Simple HSL→RGB approximation
  const s = 0.7;
  const l = 0.45 + t * 0.1; // brighter as temp rises

  // Convert HSL to RGB
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((hue * 6) % 2) - 1));
  const m = l - c / 2;

  let rp = 0, gp = 0, bp = 0;
  if (hue < 1 / 6)       { rp = c; gp = x; bp = 0; }
  else if (hue < 2 / 6)  { rp = x; gp = c; bp = 0; }
  else if (hue < 3 / 6)  { rp = 0; gp = c; bp = x; }
  else if (hue < 4 / 6)  { rp = 0; gp = x; bp = c; }
  else if (hue < 5 / 6)  { rp = x; gp = 0; bp = c; }
  else                    { rp = c; gp = 0; bp = x; }

  return {
    r: Math.round((rp + m) * 255) / 255,
    g: Math.round((gp + m) * 255) / 255,
    b: Math.round((bp + m) * 255) / 255,
  };
}

/**
 * Quick check if a plant combo would create a visually interesting model.
 * Returns a "visual interest score" 0-100.
 */
export function computeVisualInterest(plants: PlantDetail[]): number {
  if (plants.length < 2) return 10;

  let score = 0;
  // Diverse heights add visual interest
  const heights = plants.map((p) => (p.height_min_cm + p.height_max_cm) / 2);
  const heightSpread = Math.max(...heights) - Math.min(...heights);
  score += Math.min(30, heightSpread / 3);

  // Diverse growth habits
  const habits = new Set(plants.map((p) => p.growth_habit));
  score += habits.size * 10;

  // Plant count
  score += Math.min(20, plants.length * 3);

  // Flowering diversity
  const flowering = plants.filter((p) => p.flowering).length;
  score += Math.min(15, flowering * 5);

  // Foliage diversity
  const foliageColors = new Set(plants.flatMap((p) => p.foliage_color));
  score += foliageColors.size * 5;

  return Math.min(100, Math.round(score));
}
