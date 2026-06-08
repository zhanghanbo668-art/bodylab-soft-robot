import React, { useState } from 'react';

import Sidebar from '../partials/Sidebar';
import Header from '../partials/Header';
import MobileTabBar from '../components/MobileTabBar';
import { useAppStore } from '../store/useAppStore';
import { searchPlants, BUILT_IN_PLANTS } from '../data/plants';
import { Search, Leaf, Thermometer, Sun, Droplets, Plus } from 'lucide-react';

const CATEGORIES = ['indoor', 'flowering', 'fern', 'succulent', 'tropical', 'herb', 'palm', 'aquatic'];
const CAT_LABELS = {
  indoor: 'Indoor', flowering: 'Flower', fern: 'Fern',
  succulent: 'Succulent', tropical: 'Tropical', herb: 'Herb',
  palm: 'Palm', aquatic: 'Aquatic',
};

function PlantPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const plants = useAppStore((s) => s.plants);
  const selectedPlant = useAppStore((s) => s.selectedPlant);
  const setSelectedPlant = useAppStore((s) => s.setSelectedPlant);

  let results;
  if (search.trim()) {
    results = searchPlants(search);
  } else {
    results = plants;
  }
  if (catFilter !== 'all') {
    results = results.filter((p) => p.category === catFilter);
  }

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
                  Plant Database
                </h1>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Browse and manage {plants.length} plant species
                </p>
              </div>
            </div>

            <div className="grid grid-cols-12 gap-6">
              {/* Plant list */}
              <div className="col-span-full lg:col-span-5">
                <div className="flex flex-col bg-white dark:bg-gray-800 shadow-xs rounded-xl">
                  <div className="px-5 pt-5">
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100">
                      Species
                    </h3>
                    {/* Search */}
                    <div className="relative mt-3">
                      <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-gray-500" />
                      <input
                        type="text"
                        placeholder="Search plants..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="form-input w-full pl-9"
                      />
                    </div>
                    {/* Category filter */}
                    <div className="flex flex-wrap gap-1 mt-3">
                      <button
                        onClick={() => setCatFilter('all')}
                        className={`px-2 py-1 text-xs rounded-full transition-colors ${
                          catFilter === 'all'
                            ? 'bg-pink-500 text-white'
                            : 'bg-gray-100 dark:bg-gray-700/50 text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
                        }`}
                      >
                        All
                      </button>
                      {CATEGORIES.map((cat) => (
                        <button
                          key={cat}
                          onClick={() => setCatFilter(cat)}
                          className={`px-2 py-1 text-xs rounded-full transition-colors ${
                            catFilter === cat
                              ? 'bg-pink-500 text-white'
                              : 'bg-gray-100 dark:bg-gray-700/50 text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
                          }`}
                        >
                          {CAT_LABELS[cat]}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="p-5 grow max-h-[600px] overflow-y-auto">
                    {results.length === 0 ? (
                      <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-8">
                        没有找到匹配的植物
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {results.map((plant) => (
                          <button
                            key={plant.id}
                            onClick={() => setSelectedPlant(plant)}
                            className={`w-full text-left px-3 py-2 rounded-lg transition-colors text-sm ${
                              selectedPlant?.id === plant.id
                                ? 'bg-pink-500/10 dark:bg-pink-500/20 border border-pink-500/30'
                                : 'hover:bg-gray-100 dark:hover:bg-gray-700/50 border border-transparent'
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <Leaf size={14} className="text-green-500 shrink-0" />
                              <div className="min-w-0 flex-1">
                                <span className="font-medium text-gray-800 dark:text-gray-100 block truncate">
                                  {plant.name}
                                </span>
                                <span className="text-xs text-gray-400 dark:text-gray-500 block truncate">
                                  {plant.name_en}
                                </span>
                              </div>
                              <span className="text-[10px] text-gray-400 dark:text-gray-500 bg-gray-100 dark:bg-gray-700/50 px-1.5 py-0.5 rounded">
                                {CAT_LABELS[plant.category] || plant.category}
                              </span>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Plant detail */}
              <div className="col-span-full lg:col-span-7">
                <div className="flex flex-col bg-white dark:bg-gray-800 shadow-xs rounded-xl">
                  <div className="px-5 pt-5">
                    <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100">
                      Plant Details
                    </h3>
                  </div>
                  <div className="p-5 grow">
                    {selectedPlant ? (
                      <div className="space-y-6">
                        {/* Header */}
                        <div>
                          <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">{selectedPlant.name}</h2>
                          <p className="text-sm italic text-gray-500 dark:text-gray-400">{selectedPlant.scientific_name}</p>
                          <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                            {selectedPlant.name_en} · {CAT_LABELS[selectedPlant.category] || selectedPlant.category}
                          </p>
                        </div>

                        {/* Description */}
                        <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                          {selectedPlant.description}
                        </p>

                        {/* Environmental params */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <div className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-4">
                            <div className="flex items-center gap-2 mb-2">
                              <Thermometer size={14} className="text-pink-500" />
                              <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Temperature</span>
                            </div>
                            <p className="text-lg font-bold text-gray-800 dark:text-gray-100">
                              {selectedPlant.temp_ideal_min_c}° — {selectedPlant.temp_ideal_max_c}°C
                            </p>
                          </div>
                          <div className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-4">
                            <div className="flex items-center gap-2 mb-2">
                              <Sun size={14} className="text-yellow-500" />
                              <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Light</span>
                            </div>
                            <p className="text-lg font-bold text-gray-800 dark:text-gray-100">
                              {selectedPlant.light_ideal_min_lux} — {selectedPlant.light_ideal_max_lux} lux
                            </p>
                          </div>
                          <div className="bg-gray-50 dark:bg-gray-900/50 rounded-lg p-4">
                            <div className="flex items-center gap-2 mb-2">
                              <Droplets size={14} className="text-blue-500" />
                              <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Humidity</span>
                            </div>
                            <p className="text-lg font-bold text-gray-800 dark:text-gray-100">
                              {selectedPlant.humidity_ideal_min}% — {selectedPlant.humidity_ideal_max}%
                            </p>
                          </div>
                        </div>

                        {/* Metadata */}
                        <div className="flex flex-wrap gap-3 text-xs text-gray-500 dark:text-gray-400">
                          <span className="bg-gray-100 dark:bg-gray-700/50 px-2 py-1 rounded">
                            Difficulty: {selectedPlant.difficulty_level}
                          </span>
                          {selectedPlant.flowering && (
                            <span className="bg-gray-100 dark:bg-gray-700/50 px-2 py-1 rounded">
                              🌸 Flowering
                            </span>
                          )}
                          <span className="bg-gray-100 dark:bg-gray-700/50 px-2 py-1 rounded">
                            Family: {selectedPlant.family}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center py-12 text-center">
                        <Leaf size={40} className="text-gray-300 dark:text-gray-600 mb-3" />
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          从左侧列表选择一个植物查看详情
                        </p>
                      </div>
                    )}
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

export default PlantPage;
