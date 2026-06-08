// ── Airbag ──
export interface AirbagState {
  id: 1 | 2 | 3;
  pressure_pa: number;
  volume_liters: number;
  internal_temp_c: number;
  airflow_m3h: number;
  target_pressure_pa: number;
  valve_opening: number;
  mode: 'inflating' | 'deflating' | 'monitoring';
}

// ── Air Hole (coupled to airbags via membrane tension) ──
export interface HoleState {
  id: 1 | 2 | 3;
  label: string;           // A', B', C'
  openness: number;        // 0=closed, 1=fully open
  status: 'closed' | 'open' | 'neutral';
}

// ── Monitoring ──
export interface MonitoringDataPoint {
  timestamp: string;
  airbags: [AirbagState, AirbagState, AirbagState];
  holes: HoleState[];       // derived from airbag combination
  ambient_temp_c: number;
  light_lux: number;
  surface_temp_c: number;
  solar_heat_w: number;
  avg_pressure_pa: number;
  avg_internal_temp_c: number;
  total_airflow_m3h: number;
}

export interface MonitoringStats {
  current_pressure_pa: number;
  current_internal_temp: number;
  current_ambient_temp: number;
  current_light: number;
  current_airflow: number;
  pressure_trend: Trend;
  temp_trend: Trend;
  light_trend: Trend;
}

export type Trend = 'up' | 'down' | 'stable';

// ── Plant ──
import type { PlantDetail, PlantCategory } from './plant';
export type { PlantDetail, PlantCategory };
export type Plant = PlantDetail;

export interface PlantFormData {
  name: string;
  name_en: string;
  scientific_name: string;
  temp_ideal_min_c: number;
  temp_ideal_max_c: number;
  light_ideal_min_lux: number;
  light_ideal_max_lux: number;
  humidity_ideal_min: number;
  humidity_ideal_max: number;
  description: string;
  category: PlantCategory;
  difficulty_level: PlantDetail['difficulty_level'];
  flowering: boolean;
}

// ── Map / Zone ──
export type ZoneType = 'park' | 'office_indoor' | 'greenhouse';

export interface DeploymentZone {
  id: string;
  name: string;
  type: ZoneType;
  lat: number;
  lng: number;
  area_sqm: number;
  description: string;
  plant_capacity: number;
}

export interface ZoneRecommendation {
  zone: DeploymentZone;
  match_score: number;
}

// ── AI ──
export type AIMode = 'active' | 'passive';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
}

export interface SystemNotification {
  id: string;
  type: 'info' | 'warning' | 'alert';
  message: string;
  timestamp: string;
  read: boolean;
}

// ── Simulation ──
// ── Combo ──
export type {
  PlantCombo,
  ComboPlantEntry,
  ComboResult,
  ComboTarget,
  RangeOverlap,
  RangeEntry,
  ConflictPair,
  ComboTemplate,
  ModelTransformParams,
  HabitModifier,
} from './combo';

export interface SimulationParams {
  base_pressure_pa: number;
  cycle_period_s: number;
  valve_opening_max: number;
  update_interval_s: number;
}

export interface LondonWeather {
  temperature: number;
  humidity: number;
  light_lux: number;
  wind_speed: number;
  condition: 'sunny' | 'cloudy' | 'overcast' | 'rain';
  sunrise: string;
  sunset: string;
}
