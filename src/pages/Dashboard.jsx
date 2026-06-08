import React, { useState } from 'react';

import Sidebar from '../partials/Sidebar';
import Header from '../partials/Header';
import MobileTabBar from '../components/MobileTabBar';
import { PressureChart } from '../components/dashboard/PressureChart';
import { TemperatureChart } from '../components/dashboard/TemperatureChart';
import { PhysicsFlow } from '../components/dashboard/PhysicsFlow';
import PsychrometricChart from '../components/dashboard/PsychrometricChart';
import { useSimulation } from '../hooks/useSimulation';
import { useAppStore } from '../store/useAppStore';
import { useMemo } from 'react';
import { Play, Square } from 'lucide-react';

function Dashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { dataPoints, isSimulating, startSimulation, stopSimulation, simulationStartTime } = useSimulation();
  const stats = useAppStore((s) => s.stats);
  const allPlants = useAppStore((s) => s.plants);
  const activeComboId = useAppStore((s) => s.activeComboId);
  const combos = useAppStore((s) => s.combos);

  // Compute plant comfort zones from active combo
  const plantZones = useMemo(() => {
    const combo = combos.find((c) => c.id === activeComboId);
    if (!combo || combo.plants.length === 0) return [];
    return combo.plants
      .map((e) => allPlants.find((p) => p.id === e.plantId))
      .filter(Boolean)
      .map((plant, i) => ({
        name: plant.name,
        tempMin: plant.temp_ideal_min_c,
        tempMax: plant.temp_ideal_max_c,
        humMin: plant.humidity_ideal_min,
        humMax: plant.humidity_ideal_max,
      }));
  }, [combos, activeComboId, allPlants]);

  const latestPoint = dataPoints[0];

  const airbags = latestPoint?.airbags || [
    { id: 1, pressure_pa: 0, mode: 'monitoring', target_pressure_pa: 3, volume_liters: 0, internal_temp_c: 0, airflow_m3h: 0, valve_opening: 0 },
    { id: 2, pressure_pa: 0, mode: 'monitoring', target_pressure_pa: 3, volume_liters: 0, internal_temp_c: 0, airflow_m3h: 0, valve_opening: 0 },
    { id: 3, pressure_pa: 0, mode: 'monitoring', target_pressure_pa: 3, volume_liters: 0, internal_temp_c: 0, airflow_m3h: 0, valve_opening: 0 },
  ];

  const avgPressure = stats?.current_pressure_pa ?? latestPoint?.avg_pressure_pa ?? 0;
  const avgTemp = stats?.current_internal_temp ?? latestPoint?.avg_internal_temp_c ?? 0;
  const totalAirflow = stats?.current_airflow ?? latestPoint?.total_airflow_m3h ?? 0;
  const lightLux = stats?.current_light ?? latestPoint?.light_lux ?? 0;

  const ModeBadge = ({ mode }) => {
    if (mode === 'inflating') return <div className="text-sm font-medium text-green-700 px-1.5 bg-green-500/20 rounded-full">Inflating</div>;
    if (mode === 'deflating') return <div className="text-sm font-medium text-pink-600 px-1.5 bg-pink-500/20 rounded-full">Deflating</div>;
    return <div className="text-sm font-medium text-gray-600 px-1.5 bg-gray-500/20 rounded-full">Monitoring</div>;
  };

  const AirbagCard = ({ index, title }) => (
    <div className="flex flex-col col-span-full sm:col-span-6 xl:col-span-4 bg-white dark:bg-gray-800 shadow-xs rounded-xl">
      <div className="px-5 pt-5">
        <header className="flex justify-between items-start mb-2">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100">{title}</h2>
        </header>
        <div className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase mb-1">气压 (Pa)</div>
        <div className="flex items-start">
          <div className="text-3xl font-bold text-gray-800 dark:text-gray-100 mr-2">
            {airbags[index].pressure_pa.toFixed(1)}
          </div>
          <ModeBadge mode={airbags[index].mode} />
        </div>
      </div>
      <div className="px-5 pb-5">
        <PressureChart data={dataPoints} simulationStartTime={simulationStartTime} />
      </div>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
      <div className="relative flex flex-col flex-1 overflow-y-auto overflow-x-hidden">
        <Header sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
        <main className="grow">
          <div className="px-4 sm:px-6 lg:px-8 py-8 w-full max-w-9xl mx-auto">
            <div className="sm:flex sm:justify-between sm:items-center mb-8">
              <div className="mb-4 sm:mb-0">
                <h1 className="text-2xl md:text-3xl text-gray-800 dark:text-gray-100 font-bold">Soft Robot Control</h1>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Real-time airbag monitoring & simulation</p>
              </div>
              <div className="grid grid-flow-col sm:auto-cols-max justify-start sm:justify-end gap-2">
                {!isSimulating ? (
                  <button onClick={startSimulation} className="btn bg-violet-500 text-white hover:bg-violet-400">
                    <Play size={14} className="mr-1" /> Start
                  </button>
                ) : (
                  <button onClick={stopSimulation} className="btn bg-gray-900 text-gray-100 hover:bg-gray-800 dark:bg-gray-100 dark:text-gray-800 dark:hover:bg-white">
                    <Square size={14} className="mr-1" /> Stop
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-12 gap-6">
              {/* Airbag 1 */}
              <AirbagCard index={0} title="Airbag 1" />
              {/* Airbag 2 */}
              <AirbagCard index={1} title="Airbag 2" />
              {/* Airbag 3 */}
              <AirbagCard index={2} title="Airbag 3" />

              {/* Hole Status — membrane-coupled to airbags */}
              <div className="flex flex-col col-span-full bg-white dark:bg-gray-800 shadow-xs rounded-xl">
                <div className="px-5 pt-5 pb-3 flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100">Air Holes (membrane-coupled)</h2>
                  <span className="text-xs text-gray-400">driven by airbag state</span>
                </div>
                <div className="px-5 pb-5">
                  <div className="grid grid-cols-3 gap-3 text-center">
                    {(latestPoint?.holes || [{id:1,label:"A'",openness:0.3,status:'neutral'},{id:2,label:"B'",openness:0.3,status:'neutral'},{id:3,label:"C'",openness:0.3,status:'neutral'}]).map((hole) => {
                      const isOpen = hole.status === 'open';
                      const isClosed = hole.status === 'closed';
                      return (
                        <div key={hole.id} className={`rounded-xl p-3 border transition-colors ${
                          isOpen ? 'bg-green-500/10 border-green-500/30' :
                          isClosed ? 'bg-red-500/5 border-red-500/20' :
                          'bg-gray-50 dark:bg-gray-900/30 border-gray-200 dark:border-gray-700'
                        }`}>
                          <div className="text-xs text-gray-400 mb-1">Hole {hole.label}</div>
                          <div className={`text-lg font-bold ${
                            isOpen ? 'text-green-500' : isClosed ? 'text-red-400' : 'text-gray-500'
                          }`}>
                            {isOpen ? 'OPEN' : isClosed ? 'CLOSED' : 'neutral'}
                          </div>
                          <div className="w-full h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full mt-2 overflow-hidden">
                            <div className="h-full rounded-full transition-all duration-500"
                              style={{
                                width: `${hole.openness * 100}%`,
                                background: isOpen ? '#4ADE80' : isClosed ? '#EF4444' : '#94A3B8',
                              }} />
                          </div>
                          <div className="text-[10px] text-gray-400 mt-1">{Math.round(hole.openness * 100)}% open</div>
                        </div>
                      );
                    })}
                  </div>
                  <p className="text-[10px] text-gray-400 mt-3 text-center">
                    Inflating opposite airbag → CLOSED · Two adjacent inflating → OPEN
                  </p>
                </div>
              </div>

              {/* Temperature Monitoring */}
              <div className="flex flex-col col-span-full sm:col-span-6 bg-white dark:bg-gray-800 shadow-xs rounded-xl">
                <div className="px-5 pt-5">
                  <header className="flex justify-between items-start mb-2">
                    <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100">Temperature</h2>
                  </header>
                </div>
                <div className="px-5 pb-5">
                  <TemperatureChart data={dataPoints} simulationStartTime={simulationStartTime} />
                </div>
              </div>

              {/* Psychrometric Chart */}
              <div className="flex flex-col col-span-full bg-white dark:bg-gray-800 shadow-xs rounded-xl">
                <div className="px-5 pt-5 pb-3">
                  <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100">Psychrometric Chart</h2>
                  <p className="text-xs text-gray-400 mt-0.5">Temperature–Humidity relationship with ASHRAE RH curves</p>
                </div>
                <div className="px-3 pb-5">
                  <PsychrometricChart
                    ambient={latestPoint ? { temperature: latestPoint.ambient_temp_c, humidity: 60 } : null}
                    airbags={latestPoint?.airbags || null}
                    plantZones={plantZones}
                  />
                </div>
              </div>

              {/* Stats Row - 4 stat cards */}
              <div className="flex flex-col col-span-full sm:col-span-3 xl:col-span-3 bg-white dark:bg-gray-800 shadow-xs rounded-xl">
                <div className="px-5 pt-5">
                  <div className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase mb-1">Avg Pressure</div>
                  <div className="text-2xl font-bold text-gray-800 dark:text-gray-100">
                    {avgPressure.toFixed(1)} <span className="text-sm font-normal text-gray-500">Pa</span>
                  </div>
                </div>
              </div>
              <div className="flex flex-col col-span-full sm:col-span-3 xl:col-span-3 bg-white dark:bg-gray-800 shadow-xs rounded-xl">
                <div className="px-5 pt-5">
                  <div className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase mb-1">Avg Temperature</div>
                  <div className="text-2xl font-bold text-gray-800 dark:text-gray-100">
                    {avgTemp.toFixed(1)} <span className="text-sm font-normal text-gray-500">C</span>
                  </div>
                </div>
              </div>
              <div className="flex flex-col col-span-full sm:col-span-3 xl:col-span-3 bg-white dark:bg-gray-800 shadow-xs rounded-xl">
                <div className="px-5 pt-5">
                  <div className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase mb-1">Total Airflow</div>
                  <div className="text-2xl font-bold text-gray-800 dark:text-gray-100">
                    {totalAirflow.toFixed(1)} <span className="text-sm font-normal text-gray-500">m3/h</span>
                  </div>
                </div>
              </div>
              <div className="flex flex-col col-span-full sm:col-span-3 xl:col-span-3 bg-white dark:bg-gray-800 shadow-xs rounded-xl">
                <div className="px-5 pt-5">
                  <div className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase mb-1">Light (lux)</div>
                  <div className="text-2xl font-bold text-gray-800 dark:text-gray-100">
                    {lightLux.toFixed(0)} <span className="text-sm font-normal text-gray-500">lux</span>
                  </div>
                </div>
              </div>

              {/* Physics Flow */}
              <div className="flex flex-col col-span-full bg-white dark:bg-gray-800 shadow-xs rounded-xl">
                <div className="px-5 pt-5">
                  <header className="flex justify-between items-start mb-2">
                    <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100">Physics Flow</h2>
                  </header>
                </div>
                <div className="px-5 pb-5">
                  <PhysicsFlow
                    volumes={[airbags[0].volume_liters, airbags[1].volume_liters, airbags[2].volume_liters]}
                    airflows={[airbags[0].airflow_m3h, airbags[1].airflow_m3h, airbags[2].airflow_m3h]}
                    temps={[airbags[0].internal_temp_c, airbags[1].internal_temp_c, airbags[2].internal_temp_c]}
                    ambient={latestPoint?.ambient_temp_c || 0}
                    solar_heat={latestPoint?.solar_heat_w || 0}
                  />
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

export default Dashboard;
