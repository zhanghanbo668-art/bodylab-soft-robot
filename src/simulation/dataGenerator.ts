/**
 * Data generator — combines London weather + multi-airbag physics into
 * a streaming simulation that runs entirely on the client (mobile).
 *
 * Each of the 3 airbags follows the same inflation cycle with a phase offset
 * so they do not all inflate simultaneously:
 *   Airbag 1: phase offset 0s
 *   Airbag 2: phase offset 20s (1/3 cycle behind)
 *   Airbag 3: phase offset 40s (2/3 cycle behind)
 *
 * No backend API needed — everything is computed locally.
 *
 * CRITICAL PHYSICS: Only pressure is measured directly (Pa gauge).
 * Volume is DERIVED from pressure via membrane mechanics.
 *
 * THERMAL MODEL: Airbag inflation drives COOLING (not greenhouse heating).
 *   - Air entering from outside cools the interior toward ambient temp
 *   - More inflation airflow = stronger cooling effect
 *   - Solar adds only +0.5~2°C above ambient (secondary modifier)
 *   - Temperature stays close to ambient (within 2-4°C normally)
 *   - Chart shows: pressure rises → temperature drops visibly
 */

import type { AirbagState, ComboTarget, MonitoringDataPoint } from '@/types';
import { weatherSim } from './londonWeather';
import { MultiAirbagEngine } from './physicsEngine';

export class DataGenerator {
  private weather = weatherSim;
  private engine = new MultiAirbagEngine();
  private running = false;
  private cycleTime = 0;
  private cyclePeriod = 60; // seconds
  private basePressure = 3; // Pa (gauge target)
  private interval: number;
  private timer: ReturnType<typeof setInterval> | null = null;
  private callback: ((dp: MonitoringDataPoint) => void) | null = null;

  /** Plant combo target — when set, adjusts base pressure to drive temp */
  private comboTarget: ComboTarget | null = null;

  /** Phase offsets (seconds) per airbag so they don't all inflate together */
  private readonly phaseOffsets = [0, 20, 40];

  constructor(intervalSec = 2) { this.interval = intervalSec; }

  /** Start generating data — calls callback with each new data point */
  start(callback: (dp: MonitoringDataPoint) => void) {
    this.running = true;
    this.callback = callback;
    this.cycleTime = 0;
    this.timer = setInterval(() => this.tick(), this.interval * 1000);
  }

  /** Set combo-optimized target parameters → adjusts pressure to hit target temp */
  setComboTarget(target: ComboTarget) {
    this.comboTarget = target;
  }

  clearComboTarget() {
    this.comboTarget = null;
  }

  stop() {
    this.running = false;
    if (this.timer) { clearInterval(this.timer); this.timer = null; }
  }

  private tick() {
    const now = new Date();
    const weather = this.weather.getConditions(now);
    this.engine.setAmbient(weather.temperature);
    this.engine.setSolarIrradiance(weather.light_lux);

    this.cycleTime += this.interval;

    // ── Combo target: compute temperature-driven pressure adjustment ──
    // When combo target is active, each airbag gets a proportional bias
    // tempError > 0 (too warm) → increase pressure → more cooling
    // tempError < 0 (too cold) → decrease pressure → reduce cooling
    let tempBias = 0;
    if (this.comboTarget) {
      const currentAvgTemp = this.engine.getPhysicsState(1)?.internal_temp_c ?? weather.temperature;
      const tempError = currentAvgTemp - this.comboTarget.tempC;
      // Proportional gain: 0.5 Pa per °C error (clamped to ±2 Pa)
      tempBias = Math.max(-2, Math.min(2, tempError * 0.5));
    }
    const adjustedBase = Math.max(0.1, Math.min(8, this.basePressure + tempBias));

    // Compute per-airbag control targets and set them all before stepping
    const controls: { targetPressure: number; valve: number; mode: AirbagState['mode'] }[] = [];

    for (let i = 0; i < 3; i++) {
      const offset = this.phaseOffsets[i];
      const phase = ((this.cycleTime + offset) % this.cyclePeriod) / this.cyclePeriod;

      let targetPressure: number, valve: number, mode: AirbagState['mode'];

      if (phase < 0.25) {
        mode = 'inflating';
        targetPressure = adjustedBase * (phase / 0.25);
        valve = 0.7;
      } else if (phase < 0.5) {
        mode = 'monitoring';
        targetPressure = adjustedBase;
        valve = 0.1;
      } else if (phase < 0.75) {
        mode = 'deflating';
        targetPressure = adjustedBase * (1 - (phase - 0.5) / 0.25);
        valve = 0.7;
      } else {
        mode = 'monitoring';
        targetPressure = 0;
        valve = 0;
      }

      controls.push({ targetPressure, valve, mode });
      this.engine.setControl(i + 1, targetPressure, valve);
    }

    // Single physics step for all 3 airbags
    const physicsStates = this.engine.step(this.interval);

    // Convert gauge pressure (from engine) to pressure_pa
    const airbagStates: AirbagState[] = physicsStates.map((state, i) => ({
      id: (i + 1) as 1 | 2 | 3,
      pressure_pa: Math.round((state.pressure_pa + this.noise(0.02)) * 100) / 100,
      volume_liters: Math.round((state.volume_liters + this.noise(0.02)) * 100) / 100,
      internal_temp_c: Math.round((state.internal_temp_c + this.noise(0.05)) * 100) / 100,
      airflow_m3h: Math.round((state.airflow_m3h + this.noise(0.001)) * 10000) / 10000,
      target_pressure_pa: Math.round(state.target_pressure_pa * 100) / 100,
      valve_opening: Math.round(controls[i].valve * 100) / 100,
      mode: controls[i].mode,
    }));

    const avgPressure = airbagStates.reduce((sum, a) => sum + a.pressure_pa, 0) / 3;
    const avgTemp = airbagStates.reduce((sum, a) => sum + a.internal_temp_c, 0) / 3;
    const totalAirflow = airbagStates.reduce((sum, a) => sum + Math.abs(a.airflow_m3h), 0);

    // Use the first airbag's surface temp / solar heat as a representative value
    const surfaceTemp = Math.round(
      (airbagStates.reduce((sum, a) => {
        const ps = this.engine.getPhysicsState(a.id);
        return sum + (ps ? ps.surface_temp_c : 0);
      }, 0) / 3 + this.noise(0.05)) * 100
    ) / 100;
    const firstState = this.engine.getPhysicsState(1);
    const solarHeat = Math.round(((firstState ? firstState.solar_heat_w : 0) + this.noise(0.01)) * 100) / 100;

    // Extract hole states from engine (same for all airbags since they're coupled)
    const holeStates = physicsStates[0]?.holes || [];

    const dp: MonitoringDataPoint = {
      timestamp: now.toISOString(),
      airbags: airbagStates as [AirbagState, AirbagState, AirbagState],
      holes: holeStates,
      ambient_temp_c: weather.temperature,
      light_lux: Math.round(weather.light_lux + this.noise(50)),
      surface_temp_c: surfaceTemp,
      solar_heat_w: solarHeat,
      avg_pressure_pa: Math.round(avgPressure * 100) / 100,
      avg_internal_temp_c: Math.round(avgTemp * 100) / 100,
      total_airflow_m3h: Math.round(totalAirflow * 10000) / 10000,
    };

    this.callback?.(dp);
  }

  private noise(std: number): number {
    return std * Math.sqrt(-2 * Math.log(Math.random())) *
      Math.cos(2 * Math.PI * Math.random());
  }
}
