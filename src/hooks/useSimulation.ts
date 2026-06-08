/**
 * useSimulation — hooks into DataGenerator to stream MonitoringDataPoints.
 *
 * Updated to work with the new MonitoringDataPoint type (3 airbags).
 * Stats calculation averages across all 3 airbags using aggregate fields
 * (avg_pressure_pa, avg_internal_temp_c, total_airflow_m3h).
 *
 * Progressive time-series: on start, clears data and records start timestamp.
 * Returns elapsedSeconds for the dashboard counter.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { DataGenerator } from '@/simulation/dataGenerator';
import { useAppStore } from '@/store/useAppStore';
import type { MonitoringStats, Trend } from '@/types';

const generator = new DataGenerator(2);

function calcTrend(prev: number, curr: number, threshold = 0.1): Trend {
  if (curr > prev + threshold) return 'up';
  if (curr < prev - threshold) return 'down';
  return 'stable';
}

export function useSimulation() {
  const {
    addDataPoint, setStats, isSimulating, setSimulating,
    dataPoints, clearDataPoints, setSimulationStartTime, simulationStartTime,
  } = useAppStore();
  const prevRef = useRef<{ avgPressure: number; avgTemp: number; light: number } | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  const startSimulation = useCallback(() => {
    if (isSimulating) return;
    // Clear existing data so charts start empty
    clearDataPoints();
    // Read combo target from store → drive simulation
    const { comboTarget } = useAppStore.getState();
    if (comboTarget) {
      generator.setComboTarget(comboTarget);
    } else {
      generator.clearComboTarget();
    }
    // Record absolute start timestamp for relative time computation
    const startTime = Date.now();
    setSimulationStartTime(startTime);
    setElapsedSeconds(0);
    setSimulating(true);
    generator.start((dp) => {
      addDataPoint(dp);

      const prev = prevRef.current;
      if (prev) {
        const stats: MonitoringStats = {
          current_pressure_pa: dp.avg_pressure_pa,
          current_internal_temp: dp.avg_internal_temp_c,
          current_ambient_temp: dp.ambient_temp_c,
          current_light: dp.light_lux,
          current_airflow: dp.total_airflow_m3h,
          pressure_trend: calcTrend(prev.avgPressure, dp.avg_pressure_pa, 0.05),
          temp_trend: calcTrend(prev.avgTemp, dp.avg_internal_temp_c, 0.05),
          light_trend: calcTrend(prev.light, dp.light_lux, 50),
        };
        setStats(stats);
      }
      prevRef.current = {
        avgPressure: dp.avg_pressure_pa,
        avgTemp: dp.avg_internal_temp_c,
        light: dp.light_lux,
      };
    });
  }, [isSimulating, addDataPoint, setStats, setSimulating, clearDataPoints, setSimulationStartTime]);

  const stopSimulation = useCallback(() => {
    generator.stop();
    setSimulating(false);
    // Keep simulationStartTime so frozen chart tooltips remain accurate
  }, [setSimulating]);

  // Tick elapsed time counter every 500ms while simulating
  useEffect(() => {
    if (isSimulating && simulationStartTime) {
      const timer = setInterval(() => {
        setElapsedSeconds(Math.floor((Date.now() - simulationStartTime) / 1000));
      }, 500);
      return () => clearInterval(timer);
    }
    // When simulation stops, keep the final elapsed value (don't reset)
  }, [isSimulating, simulationStartTime]);

  useEffect(() => {
    return () => { generator.stop(); };
  }, []);

  return {
    dataPoints,
    isSimulating,
    startSimulation,
    stopSimulation,
    elapsedSeconds,
    simulationStartTime,
  };
}
