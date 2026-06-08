import React, { useState, useMemo } from 'react';
import Sidebar from '../partials/Sidebar';
import Header from '../partials/Header';
import MobileTabBar from '../components/MobileTabBar';
import { useAppStore } from '../store/useAppStore';
import { searchPlants } from '../data/plants';
import { computeCompatibility } from '../combo-optimizer';
import { GitCompare, Leaf, Search, X, Check, Sparkles, AlertTriangle, Thermometer, Sun, Droplets, CheckCircle2, Plus, Trash2, Layers } from 'lucide-react';

const CAT_LABELS = {
  indoor: 'Indoor', flowering: 'Flower', fern: 'Fern', succulent: 'Succulent',
  tropical: 'Tropical', herb: 'Herb', palm: 'Palm', aquatic: 'Aquatic',
};
const ALL_CATS = ['indoor', 'flowering', 'fern', 'succulent', 'tropical', 'herb', 'palm', 'aquatic'];

// ═══════════════ Sub-components ═══════════════

function ScoreRing({ score, size = 64 }) {
  const pct = Math.round(score * 100);
  const stroke = 4;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score * circ);
  const color = pct >= 70 ? '#4ADE80' : pct >= 40 ? '#F59E0B' : '#EF4444';
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor"
          strokeWidth={stroke} className="text-gray-200 dark:text-gray-700" />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color}
          strokeWidth={stroke} strokeDasharray={circ} strokeDashoffset={offset}
          strokeLinecap="round" style={{ transition: 'stroke-dashoffset 0.5s ease' }} />
      </svg>
      <span className="absolute text-sm font-bold" style={{ color }}>{pct}%</span>
    </div>
  );
}

function DimensionBar({ icon, label, score, overlap }) {
  const w = Math.round(score * 100);
  const c = w >= 70 ? '#4ADE80' : w >= 40 ? '#F59E0B' : '#EF4444';
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span className="text-gray-500 flex items-center gap-1.5">{icon} {label}</span>
        <span className="font-mono text-gray-600 dark:text-gray-400">{w}%</span>
      </div>
      <div className="w-full h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
        <div className="h-full rounded-full transition-all duration-300" style={{ width: `${w}%`, background: c }} />
      </div>
      {overlap && (
        <div className="text-[10px] text-gray-400">Overlap:  {overlap.min}-{overlap.max}</div>
      )}
    </div>
  );
}

// ═══════════════ Main ═══════════════

function ComboPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [comboName, setComboName] = useState('');

  const allPlants = useAppStore((s) => s.plants);
  const combos = useAppStore((s) => s.combos);
  const activeComboId = useAppStore((s) => s.activeComboId);
  const {
    createCombo, deleteCombo, setActiveCombo,
    addPlantToCombo, removePlantFromCombo,
  } = useAppStore();

  // Active combo & its plants
  const activeCombo = combos.find((c) => c.id === activeComboId);
  const comboPlantIds = activeCombo?.plants.map((e) => e.plantId) || [];
  const comboPlants = comboPlantIds
    .map((id) => allPlants.find((p) => p.id === id))
    .filter(Boolean);

  // Real-time compatibility (auto-compute when >= 2 plants selected)
  const comboResult = useMemo(() => {
    if (comboPlants.length < 2) return null;
    return computeCompatibility(comboPlants);
  }, [comboPlants]);

  // Filtered plant search
  let filtered = search.trim() ? searchPlants(search) : allPlants;
  if (catFilter !== 'all') filtered = filtered.filter((p) => p.category === catFilter);

  const selectedSet = new Set(comboPlantIds);

  const handleTogglePlant = (plantId) => {
    if (!activeComboId) {
      // Auto-create combo on first plant selection
      const id = createCombo(comboName.trim() || 'New Combo');
      addPlantToCombo(id, plantId);
      return;
    }
    if (selectedSet.has(plantId)) {
      removePlantFromCombo(activeComboId, plantId);
    } else {
      addPlantToCombo(activeComboId, plantId);
    }
  };

  const handleCreate = () => {
    if (!comboName.trim()) return;
    createCombo(comboName.trim());
    setComboName('');
  };

  const t = comboResult?.recommendedTargets;

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
      <div className="relative flex flex-col flex-1 overflow-y-auto overflow-x-hidden">
        <Header sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
        <main className="grow">
          <div className="px-4 sm:px-6 lg:px-8 py-8 w-full max-w-9xl mx-auto">
            <h1 className="text-2xl md:text-3xl text-gray-800 dark:text-gray-100 font-bold mb-6">
              Plant Combo Optimizer
            </h1>

            <div className="grid grid-cols-12 gap-6">

              {/* ═══ COLUMN 1: Combo Manager + Plant Library ═══ */}
              <div className="col-span-full lg:col-span-7 space-y-4">

                {/* ── Combo bar ── */}
                <div className="flex items-center gap-3 flex-wrap">
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <input
                      value={comboName} onChange={(e) => setComboName(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
                      placeholder="Name"
                      className="flex-1 text-sm rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 px-3 py-2 text-gray-700 dark:text-gray-300 placeholder-gray-400 outline-none focus:border-pink-500 max-w-[160px]"
                    />
                    <button onClick={handleCreate}
                      className="btn text-xs bg-pink-500 text-white hover:bg-pink-400 px-3 py-2">
                      <Plus size={14} /> New
                    </button>
                  </div>

                  {/* Saved combos */}
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {combos.map((c) => (
                      <div key={c.id} className="flex items-center">
                        <button
                          onClick={() => setActiveCombo(c.id)}
                          className={`text-xs px-3 py-1.5 rounded-lg transition-colors ${
                            activeComboId === c.id
                              ? 'bg-pink-500 text-white'
                              : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50'
                          }`}
                        >
                          {c.name} <span className="opacity-60 ml-1">{c.plants.length}</span>
                        </button>
                        <button onClick={() => deleteCombo(c.id)}
                          className="p-1 text-gray-400 hover:text-red-500 ml-0.5">
                          <X size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* ── Selected plants strip ── */}
                {comboPlants.length > 0 && (
                  <div className="bg-green-500/5 dark:bg-green-500/10 border border-green-500/20 rounded-xl p-3">
                    <div className="text-xs font-semibold text-gray-600 dark:text-gray-300 mb-2 flex items-center gap-2">
                      <Layers size={12} className="text-green-500" />
                      Selected ({comboPlants.length} )
                      {activeComboId && (
                        <span className="font-normal text-gray-400">— {activeCombo?.name}</span>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {comboPlants.map((plant) => (
                        <span key={plant.id}
                          className="inline-flex items-center gap-1 text-xs bg-white dark:bg-gray-800 border border-green-500/30 rounded-lg px-2 py-1 text-gray-700 dark:text-gray-200">
                          {plant.name}
                          <button onClick={() => handleTogglePlant(plant.id)}
                            className="text-gray-400 hover:text-red-500 ml-0.5">
                            <X size={11} />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* ── Plant library ── */}
                <div className="bg-white dark:bg-gray-800 shadow-xs rounded-xl">
                  <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-700/60">
                    <div className="flex items-center gap-2 mb-2">
                      <Leaf size={14} className="text-green-500" />
                      <span className="text-sm font-semibold text-gray-800 dark:text-gray-100">Plant Database</span>
                      <span className="text-xs text-gray-400">({allPlants.length} )</span>
                    </div>
                    <div className="relative">
                      <Search size={12} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        value={search} onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search name or species..."
                        className="w-full text-xs rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 pl-7 pr-8 py-2 text-gray-700 dark:text-gray-300 placeholder-gray-400 outline-none focus:border-pink-500"
                      />
                      {search && (
                        <button onClick={() => setSearch('')} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400">
                          <X size={12} />
                        </button>
                      )}
                    </div>
                  </div>
                  {/* Category chips */}
                  <div className="px-4 py-2 flex flex-wrap gap-1">
                    <button onClick={() => setCatFilter('all')}
                      className={`text-[10px] px-2 py-0.5 rounded-full ${catFilter === 'all' ? 'bg-pink-500 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-600'}`}>
                      All
                    </button>
                    {ALL_CATS.map((cat) => (
                      <button key={cat} onClick={() => setCatFilter(cat)}
                        className={`text-[10px] px-2 py-0.5 rounded-full ${catFilter === cat ? 'bg-pink-500 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-600'}`}>
                        {CAT_LABELS[cat]}
                      </button>
                    ))}
                  </div>
                  {/* Plant grid */}
                  <div className="px-3 pb-3 max-h-[400px] overflow-y-auto">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                      {filtered.slice(0, 60).map((plant) => {
                        const selected = selectedSet.has(plant.id);
                        return (
                          <button
                            key={plant.id}
                            onClick={() => handleTogglePlant(plant.id)}
                            className={`text-left px-3 py-2 rounded-lg transition-colors text-xs ${
                              selected
                                ? 'bg-green-500/10 border border-green-500/30'
                                : 'bg-gray-50 dark:bg-gray-900/30 border border-transparent hover:bg-gray-100 dark:hover:bg-gray-900/50'
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <span className={`w-4 h-4 rounded flex items-center justify-center shrink-0 ${
                                selected ? 'bg-green-500 text-white' : 'border border-gray-300 dark:border-gray-600'
                              }`}>
                                {selected && <Check size={10} />}
                              </span>
                              <span className="font-medium text-gray-800 dark:text-gray-100 truncate">{plant.name}</span>
                            </div>
                            <div className="flex gap-2 mt-1 ml-6 text-[10px] text-gray-400">
                              <span>🌡{plant.temp_ideal_min_c}-{plant.temp_ideal_max_c}°C</span>
                              <span>☀️{plant.light_category}</span>
                              <span>💧{plant.humidity_ideal_min}-{plant.humidity_ideal_max}%</span>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* ═══ COLUMN 2: Analysis Results ═══ */}
              <div className="col-span-full lg:col-span-5">
                <div className="bg-white dark:bg-gray-800 shadow-xs rounded-xl sticky top-4">
                  <div className="px-5 pt-5 pb-3 flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-100 flex items-center gap-2">
                      <Sparkles size={14} className="text-pink-500" /> Compatibility Analysis
                    </h3>
                    {comboPlants.length > 0 && (
                      <span className="text-xs text-gray-400">{comboPlants.length} plants</span>
                    )}
                  </div>

                  {comboResult ? (
                    <div className="px-5 pb-5 space-y-4">
                      {/* Score + verdict */}
                      <div className="flex items-center gap-4 p-4 bg-gray-50 dark:bg-gray-900/30 rounded-xl">
                        <ScoreRing score={comboResult.overallScore} />
                        <div>
                          <div className="text-sm font-semibold text-gray-800 dark:text-gray-100">
                            {comboResult.overallScore >= 0.7 ? '🟢 Highly Compatible' :
                             comboResult.overallScore >= 0.4 ? '🟡 Partially Compatible' : '🔴 Low Compatibility'}
                          </div>
                          <div className="text-xs text-gray-500 mt-1">
                            {comboResult.conflicts.length > 0
                              ? `${comboResult.conflicts.length} conflicts`
                              : 'All plants are compatible'}
                          </div>
                        </div>
                      </div>

                      {/* Dimension bars */}
                      <div className="space-y-3">
                        {comboResult.dimensions.map((dim) => (
                          <DimensionBar
                            key={dim.dimension}
                            icon={dim.dimension === 'temperature' ? <Thermometer size={12} className="text-red-400" /> :
                                  dim.dimension === 'humidity' ? <Droplets size={12} className="text-blue-400" /> :
                                  <Sun size={12} className="text-yellow-400" />}
                            label={dim.dimension === 'temperature' ? 'Temperature' :
                                   dim.dimension === 'humidity' ? 'Humidity' : 'Light'}
                            score={dim.score}
                            overlap={dim.overlap}
                          />
                        ))}
                      </div>

                      {/* Target params */}
                      {t && (
                        <div className="p-4 bg-green-500/5 dark:bg-green-500/10 rounded-xl border border-green-500/20">
                          <div className="text-xs font-semibold text-gray-800 dark:text-gray-100 mb-3">
                            🎯 Recommended Params
                          </div>
                          <div className="grid grid-cols-3 gap-3 text-center">
                            {[
                              { label: 'Temperature', value: `${t.tempC}°C`, sub: `${t.tempRange.min}-${t.tempRange.max}°C`, color: 'text-red-400' },
                              { label: 'Humidity', value: `${t.humidity}%`, sub: `${t.humidityRange.min}-${t.humidityRange.max}%`, color: 'text-blue-400' },
                              { label: 'Light', value: `${t.lightLux.toLocaleString()} lx`, sub: `${t.lightRange.min.toLocaleString()}-${t.lightRange.max.toLocaleString()}`, color: 'text-yellow-400' },
                            ].map((m) => (
                              <div key={m.label} className="bg-white dark:bg-gray-800 rounded-lg p-2">
                                <div className={`text-sm font-bold ${m.color}`}>{m.value}</div>
                                <div className="text-[10px] text-gray-400 mt-0.5">{m.label}</div>
                                <div className="text-[9px] text-gray-400">{m.sub}</div>
                              </div>
                            ))}
                          </div>
                          <div className="grid grid-cols-3 gap-2 mt-2 text-center text-[10px] text-gray-400">
                            <div>Water every {t.wateringIntervalDays}d</div>
                            <div>pH {t.soilPhRange.min}-{t.soilPhRange.max}</div>
                            <div>{t.dominantCategory}</div>
                          </div>
                        </div>
                      )}

                      {/* Conflicts */}
                      {comboResult.conflicts.length > 0 && (
                        <div className="space-y-1.5">
                          <div className="text-xs font-semibold text-amber-600 flex items-center gap-1">
                            <AlertTriangle size={12} /> Conflicts
                          </div>
                          {comboResult.conflicts.map((c, i) => (
                            <div key={i} className="text-[11px] text-gray-600 dark:text-gray-400 bg-amber-50 dark:bg-amber-500/10 rounded-lg p-2.5">
                              <span className="font-medium">{c.plantAName}</span>
                              <span className="text-gray-400"> ↔ </span>
                              <span className="font-medium">{c.plantBName}</span>
                              <span className="text-amber-600 ml-1">[{c.dimensions.join('/')}incompatible]</span>
                              <p className="text-gray-400 mt-0.5">{c.suggestion}</p>
                            </div>
                          ))}
                        </div>
                      )}

                      {comboResult.conflicts.length === 0 && comboResult.plantCount >= 2 && (
                        <div className="flex items-center gap-2 text-xs text-green-600 bg-green-50 dark:bg-green-500/10 rounded-lg p-3">
                          <CheckCircle2 size={14} /> 所有plants兼容，可放心Combo植
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-16 text-center px-5">
                      <GitCompare size={40} className="text-gray-300 dark:text-gray-600 mb-3" />
                      <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">Select PlantsStartAnalyze</p>
                      <p className="text-xs text-gray-400 mt-1">
                        {comboPlants.length === 0 ? '从左侧Plant DB中选择至少 2 plants' :
                         comboPlants.length === 1 ? `more needed ${2 - comboPlants.length} ` :
                         'Analyzing...'}
                      </p>
                    </div>
                  )}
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

export default ComboPage;
