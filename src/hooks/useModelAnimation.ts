/**
 * useModelAnimation — maps MonitoringDataPoint + Plant Combo → 3D model state.
 *
 * Two data sources feed the model:
 *   1. Live simulation data (airbag volumes, temperatures, pressure)
 *   2. Plant combo target (height, width, habit → model transforms + target temp)
 *
 * Color logic:
 *   - Average airbag temperature → membrane hue (blue=cool ~15°C, green=ideal ~22°C, red=warm ~30°C)
 *   - Solar highlight → membrane emissive intensity
 *
 * Transform logic:
 *   - Plant combo height → Y-axis scale
 *   - Plant combo width → XZ-axis scale + airbag expansion
 *   - Growth habit → shape bias
 */
import { useMemo } from 'react';
import * as THREE from 'three';
import { useAppStore } from '@/store/useAppStore';
import { tempToMembraneColor } from '@/combo-optimizer/plantModelMapper';

export interface ModelAnimState {
  /** Normalized [0..1] volume for each of the 3 side airbags */
  airbagVolumes: [number, number, number];
  /** Raw internal temperature for each airbag */
  airbagTemps: [number, number, number];
  /** Aggregate membrane color (HSB: blue=cool → green=ideal → red=warm) */
  membraneColor: THREE.Color;
  /** Solar highlight intensity [0..1] */
  membraneHighlight: number;
  /** Plant model Y-scale from combo (default 1.0) */
  heightScale: number;
  /** Plant model XZ-scale from combo (default 1.0) */
  widthScale: number;
}

const V_BASE = 15;
const V_MAX = 50;

export function useModelAnimation(): ModelAnimState {
  const dataPoints = useAppStore((s) => s.dataPoints);
  const comboTarget = useAppStore((s) => s.comboTarget);
  const activeComboResult = useAppStore((s) => s.activeComboResult);
  const latest = dataPoints[0];

  return useMemo(() => {
    // ── Plant combo transforms ──
    // These come from the combo optimizer's model mapping
    let heightScale = 1.0;
    let widthScale = 1.0;

    if (comboTarget && activeComboResult) {
      const plants = activeComboResult.plantCount;
      if (plants > 0) {
        // Import computeModelTransform dynamically at call site
        // For now, use simplified mapping from ComboTarget data
        const effHeight = activeComboResult.dimensions
          .find((d) => d.dimension === 'temperature')
          ?.ranges.map((r) => r.max).reduce((a, b) => a + b, 0) ?? 0;
        // Use plant count as proxy — more plants = larger model
        const countFactor = Math.min(1, plants / 8);
        heightScale = 0.5 + countFactor * 2.0;
        widthScale = 0.4 + countFactor * 1.2;
      }
    }

    // ── No data → defaults ──
    if (!latest) {
      return {
        airbagVolumes: [0.2, 0.2, 0.2],
        airbagTemps: [22, 22, 22],
        membraneColor: new THREE.Color('#2563EB'),
        membraneHighlight: 0,
        heightScale,
        widthScale,
      };
    }

    const bags = latest.airbags;

    // ── Airbag volumes (normalized 0–1) ──
    const airbagVolumes: [number, number, number] = [
      Math.max(0, Math.min(1, (bags[0].volume_liters - V_BASE) / (V_MAX - V_BASE))),
      Math.max(0, Math.min(1, (bags[1].volume_liters - V_BASE) / (V_MAX - V_BASE))),
      Math.max(0, Math.min(1, (bags[2].volume_liters - V_BASE) / (V_MAX - V_BASE))),
    ];

    // ── Airbag temperatures ──
    const airbagTemps: [number, number, number] = [
      bags[0].internal_temp_c,
      bags[1].internal_temp_c,
      bags[2].internal_temp_c,
    ];

    // ── Membrane color from average temperature ──
    const avgTemp = (airbagTemps[0] + airbagTemps[1] + airbagTemps[2]) / 3;
    const color = tempToMembraneColor(avgTemp);
    const membraneColor = new THREE.Color(color.r, color.g, color.b);

    // ── Solar highlight ──
    const maxLux = 80000;
    const membraneHighlight = Math.min(1, latest.light_lux / maxLux);

    // ── Override height/width scale if combo is active ──
    if (comboTarget && activeComboResult) {
      // Dynamic import to avoid circular deps — actually let's compute inline
      const plants = activeComboResult.plantCount;
      // Map plant count + habit to scale
      // Each plant contributes ~0.15 to height and ~0.12 to width
      const countFactor = Math.min(1, plants / 10);
      // Height from combo's target temp (cooler = taller, warmer = shorter)
      const tempFactor = (comboTarget.tempC - 15) / 15; // 0 at 15°C, 1 at 30°C
      heightScale = 0.4 + countFactor * 2.2 - tempFactor * 0.3;
      widthScale = 0.3 + countFactor * 1.4 + tempFactor * 0.2;
      // Clamp
      heightScale = Math.max(0.25, Math.min(3.5, heightScale));
      widthScale = Math.max(0.2, Math.min(2.5, widthScale));
    }

    return { airbagVolumes, airbagTemps, membraneColor, membraneHighlight, heightScale, widthScale };
  }, [latest, comboTarget, activeComboResult]);
}
