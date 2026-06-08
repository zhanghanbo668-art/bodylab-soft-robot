import React, { useState } from 'react';
import * as THREE from 'three';

import Sidebar from '../partials/Sidebar';
import Header from '../partials/Header';
import MobileTabBar from '../components/MobileTabBar';
import { ModelScene } from '../components/model/ModelScene';
import { ModelControls } from '../components/model/ModelControls';
import { useSimulation } from '../hooks/useSimulation';
import { useAppStore } from '../store/useAppStore';
import { Play, Square } from 'lucide-react';

function ModelPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { isSimulating, startSimulation, stopSimulation } = useSimulation();
  const dataPoints = useAppStore((s) => s.dataPoints);

  const [layers, setLayers] = useState({
    rod: true,
    membrane: true,
    airbags: true,
    airbag1: true,
    airbag2: true,
    airbag3: true,
  });

  const latest = dataPoints[0];
  const airbagExpansions = latest
    ? [
        latest.airbags[0].pressure_pa / (latest.airbags[0].target_pressure_pa || 3),
        latest.airbags[1].pressure_pa / (latest.airbags[1].target_pressure_pa || 3),
        latest.airbags[2].pressure_pa / (latest.airbags[2].target_pressure_pa || 3),
      ]
    : [0.2, 0.2, 0.2];

  const handleToggle = (layer) => {
    setLayers((prev) => ({ ...prev, [layer]: !prev[layer] }));
  };

  const handlePresetView = (view) => {
    // Camera control would be handled via a ref to OrbitControls
    // For now this is a placeholder
  };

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
                  3D Model
                </h1>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Soft robot structural visualization
                </p>
              </div>
              <div className="grid grid-flow-col sm:auto-cols-max justify-start sm:justify-end gap-2">
                {!isSimulating ? (
                  <button
                    onClick={startSimulation}
                    className="btn bg-pink-500 text-white hover:bg-pink-400 dark:bg-pink-500 dark:hover:bg-pink-400"
                  >
                    <Play size={14} className="mr-1" />
                    Start
                  </button>
                ) : (
                  <button
                    onClick={stopSimulation}
                    className="btn bg-gray-900 text-gray-100 hover:bg-gray-800 dark:bg-gray-100 dark:text-gray-800 dark:hover:bg-white"
                  >
                    <Square size={14} className="mr-1" />
                    Stop
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-12 gap-6">
              {/* 3D Model Viewer */}
              <div className="col-span-full lg:col-span-9">
                <div className="flex flex-col bg-white dark:bg-gray-800 shadow-xs rounded-xl">
                  <div className="px-5 pt-5">
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100">
                      Soft Robot — 3D Visualization
                    </h3>
                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                      Drag to rotate. Scroll to zoom. Simulation data drives airbag inflation.
                    </p>
                  </div>
                  <div className="p-5 grow">
                    <div className="h-[500px] w-full overflow-hidden rounded-xl">
                      <ModelScene
                        rodColor={new THREE.Color('#4ADE80')}
                        membraneColor={new THREE.Color('#EC4899')}
                        membraneOpacity={0.65}
                        airbagExpansions={airbagExpansions}
                        heightScale={1.0}
                        widthScale={1.0}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Controls sidebar */}
              <div className="col-span-full lg:col-span-3">
                <div className="flex flex-col bg-white dark:bg-gray-800 shadow-xs rounded-xl">
                  <div className="px-5 pt-5">
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100">
                      Controls
                    </h3>
                  </div>
                  <div className="p-5 grow">
                    <ModelControls layers={layers} onToggle={handleToggle} onPresetView={handlePresetView} />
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

export default ModelPage;
