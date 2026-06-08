/**
 * Soft Robot Physics Engine — Membrane-Tension-Coupled Ventilation Model
 *
 * ## Physical Structure
 *   3 airbags (A:0°, B:120°, C:240°) alternating with 3 air holes
 *   Each airbag's corresponding air hole is on the OPPOSITE side (180° apart):
 *     Airbag A (0°)   ↔  Air hole A' (180°)
 *     Airbag B (120°) ↔  Air hole B' (300°)
 *     Airbag C (240°) ↔  Air hole C' (60°)
 *
 * ## Hole Mechanics (coupled via membrane tension)
 *   - Single airbag inflation → opposite hole CLOSED (compressed), others neutral
 *   - Two adjacent airbags inflate → hole between them OPENED (stretched)
 *   - All three inflate → all holes compressed/squeezed
 *
 * ## Hole State Table (A,B,C = airbags inflating)
 *   | Pattern | Hole A' | Hole B' | Hole C' |
 *   |---------|---------|---------|---------|
 *   | ---     | neutral | neutral | neutral |
 *   | A--     | CLOSED  | neutral | neutral |
 *   | -B-     | neutral | CLOSED  | neutral |
 *   | --C     | neutral | neutral | CLOSED  |
 *   | AB-     | CLOSED  | CLOSED  | OPEN    |
 *   | -BC     | OPEN    | CLOSED  | CLOSED  |
 *   | A-C     | CLOSED  | OPEN    | CLOSED  |
 *   | ABC     | squeezed| squeezed| squeezed|
 *
 * ## Temperature Control via Selective Ventilation
 *   - OPEN hole → airflow enters → cools interior toward ambient
 *   - CLOSED hole → no airflow through that hole
 *   - Neutral → limited passive airflow
 *   - By choosing which airbags to inflate, operator selects which holes open,
 *     controlling airflow direction and cooling rate
 */

export interface HoleState {
  id: number;            // 1, 2, 3
  label: string;         // A', B', C'
  openness: number;      // 0 (closed) to 1 (fully open), neutral ~0.3
  status: 'closed' | 'open' | 'neutral';
}

export interface PhysicsState {
  volume_liters: number;
  internal_temp_c: number;
  pressure_pa: number;
  airflow_m3h: number;
  target_pressure_pa: number;
  surface_temp_c: number;
  solar_heat_w: number;
  holes: HoleState[];      // Derived hole states
}

const AIR_DENSITY = 1.225;

export class AirbagPhysicsEngine {
  private maxVolume = 50;
  private minVolume = 5;
  private baseVolume = 15;

  private valveCoefficient = 0.6;
  private valveAreaMax = 0.001;

  // Thermal params
  private coolingRate = 0.15;
  private solarGain = 4e-7;
  private heatLossRate = 0.02;
  private compressionHeatRate = 1.5;
  private compressionDecay = 0.4;

  private membraneCompliance = 0.5;
  private membraneStiffness = 0.5;

  private volume = this.baseVolume;
  private internalTemp = 18;
  private surfaceTemp = 18;
  private ambientTemp = 18;
  private solarIrradiance = 0;
  private pressure = 101325;
  private airflow = 0;
  private targetPressure = 0;
  private valveOpening = 0;
  private prevValveOpening = 0;
  private compressionTimer = 999;
  private initialized = false;

  // ID for hole mapping
  public airbagId: number;

  constructor(id: number) {
    this.airbagId = id;
  }

  setAmbient(tempC: number) {
    this.ambientTemp = tempC;
    if (!this.initialized) {
      this.internalTemp = tempC + 0.8;
      this.surfaceTemp = this.internalTemp;
      this.initialized = true;
    }
  }

  setSolarIrradiance(lux: number) { this.solarIrradiance = lux; }

  setControl(pressurePascals: number, valveOpening: number) {
    this.targetPressure = Math.max(0, pressurePascals);
    this.valveOpening = Math.max(0, Math.min(1, valveOpening));
  }

  step(dt: number, holeOpenness: number): PhysicsState {
    dt = Math.min(dt, 5);
    const gaugePressure = this.pressure - 101325;
    const pressureDiff = this.targetPressure - gaugePressure;

    // 1. Airflow through valve — modulated by hole openness
    const valveArea = this.valveAreaMax * this.valveOpening;
    if (Math.abs(pressureDiff) > 0.01) {
      const sign = pressureDiff > 0 ? 1 : -1;
      const deltaP_pa = Math.abs(pressureDiff);
      this.airflow = sign * this.valveCoefficient * valveArea *
        Math.sqrt(2 * deltaP_pa / AIR_DENSITY) * 3600;
    } else {
      this.airflow *= 0.9;
    }

    // 2. Volume — derived from membrane mechanics
    let volChange = (this.airflow / 3600) * dt * 1000;
    volChange += this.membraneCompliance * pressureDiff * dt * 0.1;
    const volNorm = (this.volume - this.minVolume) / (this.maxVolume - this.minVolume);
    const stiffnessFactor = 1 + this.membraneStiffness * volNorm * volNorm * 3;
    volChange /= stiffnessFactor;
    this.volume = Math.max(this.minVolume, Math.min(this.maxVolume, this.volume + volChange));

    // 3. TEMPERATURE — airflow through hole drives cooling
    //    holeOpenness modulates how much external air enters
    const deltaT = this.internalTemp - this.ambientTemp;
    const coolingEffect = -this.coolingRate * this.airflow * deltaT * holeOpenness;
    const solarHeating = this.solarGain * this.solarIrradiance;
    const heatLoss = -this.heatLossRate * deltaT;

    const inflationJustStarted = this.prevValveOpening < 0.3 && this.valveOpening >= 0.5;
    if (inflationJustStarted) { this.compressionTimer = 0; }
    const compressionHeat = deltaT > -1
      ? this.compressionHeatRate * this.valveOpening * Math.exp(-this.compressionTimer * this.compressionDecay)
      : 0;

    const dT = (coolingEffect + solarHeating + heatLoss) * dt + compressionHeat;
    this.internalTemp += dT;
    this.internalTemp = Math.max(this.ambientTemp - 5, Math.min(this.ambientTemp + 5, this.internalTemp));
    this.surfaceTemp = this.internalTemp + this.solarGain * this.solarIrradiance * 100;

    this.compressionTimer += dt;
    this.prevValveOpening = this.valveOpening;

    // 4. Pressure
    const volRatio = this.volume / this.baseVolume;
    const tempRatio = this.internalTemp / Math.max(this.ambientTemp, 1);
    this.pressure = 101325 + this.targetPressure * volRatio * tempRatio;
    this.pressure += this.gaussian(0, 0.5);

    return this.getState();
  }

  /** Compute hole states based on which airbags are inflating */
  static computeHoleStates(airbagStates: { id: number; inflating: boolean }[]): HoleState[] {
    const inflating = new Set(airbagStates.filter(a => a.inflating).map(a => a.id));
    const holes: HoleState[] = [];

    for (let holeId = 1; holeId <= 3; holeId++) {
      const oppositeBag = holeId;         // airbag N is opposite hole N
      const bagBefore = holeId === 1 ? 3 : holeId - 1;  // CCW neighbor
      const bagAfter = holeId === 3 ? 1 : holeId + 1;   // CW neighbor

      const oppInflating = inflating.has(oppositeBag);
      const beforeInflating = inflating.has(bagBefore);
      const afterInflating = inflating.has(bagAfter);

      let openness: number;
      let status: HoleState['status'];

      if (beforeInflating && afterInflating && !oppInflating) {
        // Two adjacent bags inflated → hole between them is OPENED (stretched)
        openness = 1.0;
        status = 'open';
      } else if (oppInflating && !(beforeInflating && afterInflating)) {
        // Opposite bag inflated → hole is CLOSED (compressed)
        openness = 0.0;
        status = 'closed';
      } else if (inflating.size === 3) {
        // All three → squeezed
        openness = 0.15;
        status = 'closed';
      } else {
        openness = 0.3; // neutral passive airflow
        status = 'neutral';
      }

      holes.push({
        id: holeId,
        label: ['', "A'", "B'", "C'"][holeId],
        openness,
        status,
      });
    }

    return holes;
  }

  getState(): PhysicsState {
    const gaugePa = Math.max(0, this.pressure - 101325);
    return {
      volume_liters: Math.round(this.volume * 100) / 100,
      internal_temp_c: Math.round(this.internalTemp * 100) / 100,
      pressure_pa: Math.round(gaugePa * 100) / 100,
      airflow_m3h: Math.round(this.airflow * 10000) / 10000,
      target_pressure_pa: Math.round(this.targetPressure * 100) / 100,
      surface_temp_c: Math.round(this.surfaceTemp * 100) / 100,
      solar_heat_w: Math.round(this.solarIrradiance * 0.0079 * 0.7 * 2.0 * 100) / 100,
      holes: [],
    };
  }

  reset() {
    this.volume = this.baseVolume;
    this.internalTemp = this.ambientTemp;
    this.surfaceTemp = this.ambientTemp;
    this.pressure = 101325;
    this.airflow = 0;
    this.compressionTimer = 999;
    this.prevValveOpening = 0;
    this.initialized = false;
  }

  private gaussian(mean: number, std: number): number {
    return mean + std * Math.sqrt(-2 * Math.log(Math.random())) * Math.cos(2 * Math.PI * Math.random());
  }
}

/**
 * MultiAirbagEngine — orchestrates 3 AirbagPhysicsEngine instances
 * with coupled hole mechanics.
 */
export class MultiAirbagEngine {
  private airbags: AirbagPhysicsEngine[];

  constructor() {
    this.airbags = [1, 2, 3].map(id => new AirbagPhysicsEngine(id));
  }

  setAmbient(tempC: number) {
    this.airbags.forEach(a => a.setAmbient(tempC));
  }

  setSolarIrradiance(lux: number) {
    this.airbags.forEach(a => a.setSolarIrradiance(lux));
  }

  setControl(airbagId: number, pressurePa: number, valve: number) {
    if (airbagId < 1 || airbagId > 3) {
      throw new Error(`airbagId must be 1, 2, or 3; got ${airbagId}`);
    }
    this.airbags[airbagId - 1].setControl(pressurePa, valve);
  }

  step(dt: number): PhysicsState[] {
    // Compute which airbags are actively inflating
    const inflatingStates = this.airbags.map((a, i) => ({
      id: i + 1,
      inflating: a.getState().target_pressure_pa > 0.5, // threshold for "active"
    }));

    const holes = AirbagPhysicsEngine.computeHoleStates(inflatingStates);

    return this.airbags.map((a, i) => {
      const holeOpenness = holes[i]?.openness ?? 0.3;
      const state = a.step(dt, holeOpenness);
      state.holes = holes;
      return state;
    });
  }

  getPhysicsState(airbagId: number): PhysicsState | undefined {
    return this.airbags[airbagId - 1]?.getState();
  }

  resetAll() {
    this.airbags.forEach(a => a.reset());
  }
}
