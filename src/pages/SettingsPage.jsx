import React, { useState } from 'react';

import Sidebar from '../partials/Sidebar';
import Header from '../partials/Header';
import MobileTabBar from '../components/MobileTabBar';
import { useAppStore } from '../store/useAppStore';
import { Settings, RotateCcw } from 'lucide-react';

const PARAM_DEFS = [
  { key: 'base_pressure_pa', label: 'Base Pressure', min: 0.5, max: 10, step: 0.5, unit: 'Pa' },
  { key: 'cycle_period_s', label: 'Cycle Period', min: 10, max: 300, step: 10, unit: 's' },
  { key: 'valve_opening_max', label: 'Max Valve Opening', min: 0.1, max: 1.0, step: 0.1, unit: '' },
  { key: 'update_interval_s', label: 'Update Interval', min: 0.5, max: 10, step: 0.5, unit: 's' },
];

function SettingsPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const simParams = useAppStore((s) => s.simParams);
  const updateSimParam = useAppStore((s) => s.updateSimParam);
  const maxDataPoints = useAppStore((s) => s.maxDataPoints);

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

      <div className="relative flex flex-col flex-1 overflow-y-auto overflow-x-hidden">
        <Header sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

        <main className="grow">
          <div className="px-4 sm:px-6 lg:px-8 py-8 w-full max-w-9xl mx-auto">
            <div className="sm:flex sm:justify-between sm:items-center mb-8">
              <div className="mb-4 sm:mb-0">
                <h1 className="text-2xl md:text-3xl text-gray-800 dark:text-gray-100 font-bold">
                  Settings
                </h1>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Simulation and application configuration
                </p>
              </div>
            </div>

            <div className="grid grid-cols-12 gap-6">
              {/* Simulation Parameters */}
              <div className="col-span-full xl:col-span-6">
                <div className="flex flex-col bg-white dark:bg-gray-800 shadow-xs rounded-xl">
                  <div className="px-5 pt-5">
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100">
                      <span className="flex items-center gap-2">
                        <Settings size={16} className="text-pink-500" />
                        Simulation Parameters
                      </span>
                    </h3>
                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                      Adjust simulation behavior
                    </p>
                  </div>
                  <div className="p-5 grow space-y-5">
                    {PARAM_DEFS.map((param) => (
                      <div key={param.key}>
                        <div className="flex items-center justify-between mb-1">
                          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                            {param.label}
                          </label>
                          <span className="text-sm font-mono text-gray-800 dark:text-gray-100 font-semibold">
                            {simParams[param.key]} {param.unit}
                          </span>
                        </div>
                        <input
                          type="range"
                          min={param.min}
                          max={param.max}
                          step={param.step}
                          value={simParams[param.key]}
                          onChange={(e) => updateSimParam(param.key, parseFloat(e.target.value))}
                          className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-pink-500"
                        />
                        <div className="flex justify-between text-[10px] text-gray-400 dark:text-gray-500 mt-0.5">
                          <span>{param.min}</span>
                          <span>{param.max}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Data Settings */}
              <div className="col-span-full xl:col-span-6">
                <div className="flex flex-col bg-white dark:bg-gray-800 shadow-xs rounded-xl">
                  <div className="px-5 pt-5">
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100">
                      Data & Display
                    </h3>
                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                      Configure data retention and display preferences
                    </p>
                  </div>
                  <div className="p-5 grow space-y-5">
                    {/* Max data points */}
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                          Max Data Points
                        </label>
                        <span className="text-sm font-mono text-gray-800 dark:text-gray-100 font-semibold">
                          {maxDataPoints}
                        </span>
                      </div>
                      <p className="text-xs text-gray-400 dark:text-gray-500 mb-2">
                        Maximum number of data points stored (affects chart history)
                      </p>
                    </div>

                    {/* Reset button */}
                    <div className="pt-4 border-t border-gray-200 dark:border-gray-700/60">
                      <button
                        onClick={() => {
                          useAppStore.getState().clearDataPoints();
                        }}
                        className="btn bg-gray-900 text-gray-100 hover:bg-gray-800 dark:bg-gray-100 dark:text-gray-800 dark:hover:bg-white"
                      >
                        <RotateCcw size={14} className="mr-1" />
                        Clear Data
                      </button>
                    </div>

                    {/* Info */}
                    <div className="bg-gray-50 dark:bg-gray-900/30 rounded-lg p-4">
                      <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
                        BodyLab Monitor v1.0 · Soft Robot Control平台
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        Simulation runs at {simParams.update_interval_s}s intervals with
                        {simParams.cycle_period_s}s inflation/deflation cycles.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>

        <MobileTabBar />
      </div>
    </div>
  );
}

export default SettingsPage;
