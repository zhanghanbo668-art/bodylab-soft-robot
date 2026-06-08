/** Plant categories for classification and recommendation */
export type PlantCategory =
  | 'indoor'
  | 'flowering'
  | 'fern'
  | 'succulent'
  | 'tropical'
  | 'herb'
  | 'palm'
  | 'aquatic';

/** Detailed plant data for the smart greenhouse control system */
export interface PlantDetail {
  // ── Identification ──
  id: string;
  name: string;                    // Chinese common name
  name_en: string;                 // English common name
  scientific_name: string;         // Latin binomial
  family: string;                  // Plant family
  category: PlantCategory;

  // ── Physical dimensions ──
  height_min_cm: number;           // Minimum mature height
  height_max_cm: number;           // Maximum mature height
  width_min_cm: number;            // Minimum mature spread/width
  width_max_cm: number;            // Maximum mature spread/width
  growth_rate: 'slow' | 'moderate' | 'fast';
  lifespan: 'annual' | 'perennial' | 'biennial';
  growth_habit: 'upright' | 'bushy' | 'trailing' | 'climbing' | 'rosette' | 'clumping';
  leaf_size_cm: number;            // Average mature leaf length in cm

  // ── Temperature requirements ──
  temp_min_c: number;              // Absolute minimum survival temp
  temp_max_c: number;              // Absolute maximum survival temp
  temp_ideal_min_c: number;        // Ideal range minimum
  temp_ideal_max_c: number;        // Ideal range maximum
  temp_night_min_c: number;        // Preferred night minimum

  // ── Light requirements ──
  light_min_lux: number;           // Minimum light to survive
  light_max_lux: number;           // Maximum light tolerated
  light_ideal_min_lux: number;     // Ideal light range minimum
  light_ideal_max_lux: number;     // Ideal light range maximum
  light_category: 'low' | 'medium-low' | 'medium' | 'medium-high' | 'high';
  direct_sun_tolerant: boolean;    // Can handle direct sunlight?
  artificial_light_suitable: boolean; // Grows under LED/grow lights?

  // ── Humidity requirements ──
  humidity_min: number;            // Minimum humidity %
  humidity_max: number;            // Maximum humidity %
  humidity_ideal_min: number;      // Ideal humidity range
  humidity_ideal_max: number;

  // ── Soil requirements ──
  soil_type: string[];             // e.g. ['loam', 'sand', 'peat']
  soil_ph_min: number;             // Minimum pH
  soil_ph_max: number;             // Maximum pH
  soil_drainage: 'poor' | 'moderate' | 'good' | 'excellent';

  // ── Water requirements ──
  watering_frequency_days_min: number; // Min days between watering
  watering_frequency_days_max: number; // Max days between watering
  watering_amount: 'light' | 'moderate' | 'heavy';
  watering_ml_per_week_min: number;    // Min water in ml per week (15cm pot)
  watering_ml_per_week_max: number;    // Max water in ml per week (15cm pot)
  drought_tolerance: 'low' | 'moderate' | 'high';

  // ── Fertilization ──
  fertilize_frequency: 'weekly' | 'biweekly' | 'monthly' | 'quarterly' | 'rarely';
  fertilize_season: string[];      // e.g. ['spring', 'summer']
  fertilizer_npk: string;          // e.g. '10-10-10', '3-1-2'

  // ── Care ──
  difficulty_level: 'beginner' | 'easy' | 'moderate' | 'challenging' | 'expert';
  pruning_needed: boolean;
  repotting_frequency_years: number;
  propagation_methods: string[];   // e.g. ['stem cutting', 'division', 'seed']
  common_pests: string[];          // e.g. ['spider mites', 'mealybugs']

  // ── Features ──
  flowering: boolean;              // Does it flower?
  flower_color: string | null;     // Flower color(s)
  flower_season: string | null;    // e.g. 'spring', 'summer', 'year-round'
  foliage_color: string[];         // e.g. ['green', 'variegated']
  air_purifying: boolean;          // NASA clean air study?
  pet_friendly: boolean;           // Safe for cats/dogs?
  fragrance: string | boolean | null;        // Scent description or true/false

  // ── Origin ──
  native_region: string;           // Geographic origin
  native_climate: string;          // Climate type

  // ── Metadata ──
  description: string;             // Care notes in Chinese
  human_friendly_score: number;    // 0-100 suitability for human-plant shared spaces
}
