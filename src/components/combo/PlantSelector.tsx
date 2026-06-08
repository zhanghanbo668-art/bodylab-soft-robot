import { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Check, Plus, Leaf, Flower2, X } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { searchPlants } from '@/data/plants';
import type { PlantDetail, PlantCategory } from '@/types';

const CATEGORIES: PlantCategory[] = ['indoor', 'flowering', 'fern', 'succulent', 'tropical', 'herb', 'palm', 'aquatic'];
const CAT_LABELS: Record<PlantCategory, string> = {
  indoor: '馃尶 瀹ゅ唴', flowering: '馃尭 瑙傝姳', fern: '馃尡 钑ㄧ被',
  succulent: '馃尩 澶氳倝', tropical: '馃尨 鐑甫', herb: '馃拹 鑽夋湰',
  palm: '馃尨 妫曟', aquatic: '馃挧 姘寸敓',
};

interface Props {
  comboId: string;
}

export function PlantSelector({ comboId }: Props) {
  const { combos, addPlantToCombo, removePlantFromCombo, computeActiveCombo } = useAppStore();
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState<PlantCategory | 'all'>('all');

  const combo = combos.find((c) => c.id === comboId);
  const selectedIds = new Set(combo?.plants.map((e) => e.plantId) || []);

  let results: PlantDetail[];
  if (search.trim()) results = searchPlants(search);
  else results = useAppStore.getState().plants;
  if (catFilter !== 'all') results = results.filter((p) => p.category === catFilter);

  const handleToggle = (plantId: string) => {
    if (selectedIds.has(plantId)) removePlantFromCombo(comboId, plantId);
    else addPlantToCombo(comboId, plantId);
  };

  const plantCount = selectedIds.size;

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-[#F1F1F3]">
          <Leaf size={15} className="text-neon-green" />
          閫夋嫨妞嶇墿
          {plantCount > 0 && <span className="text-xs font-normal text-[#64748B]">锛堝凡閫?{plantCount} 绉嶏級</span>}
        </h3>
        <button
          onClick={() => computeActiveCombo()}
          disabled={plantCount < 2}
          className="flex items-center gap-1.5 rounded-xl bg-neon-green px-3 py-1.5 text-xs font-semibold text-[#0A0A0F] shadow-neon-green transition-all disabled:bg-cyber-elevated disabled:text-[#64748B] disabled:shadow-none"
        >
          鍒嗘瀽鎼厤
        </button>
      </div>

      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#64748B]" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="鎼滅储妞嶇墿..." className="cyber-input w-full rounded-xl pl-8 pr-8 py-2 text-sm" />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-[#64748B] hover:text-[#F1F1F3]">
              <X size={13} />
            </button>
          )}
        </div>
        <select value={catFilter} onChange={(e) => setCatFilter(e.target.value as PlantCategory | 'all')} className="cyber-select rounded-xl px-2.5 py-2 text-sm">
          <option value="all">鍏ㄩ儴鍒嗙被</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{CAT_LABELS[c]}</option>)}
        </select>
      </div>

      <div className="grid max-h-[400px] grid-cols-1 gap-1.5 overflow-y-auto sm:grid-cols-2">
        {results.slice(0, 60).map((plant) => {
          const selected = selectedIds.has(plant.id);
          return (
            <motion.button
              key={plant.id}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleToggle(plant.id)}
              className={`rounded-xl border p-2.5 text-left text-sm transition-all ${
                selected
                  ? 'border-neon-green/35 bg-neon-green/10 shadow-neon-green'
                  : 'border-cyber-border bg-cyber-card hover:border-neon-green/20'
              }`}
            >
              <div className="flex items-center gap-2">
                <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-xs transition-all ${
                  selected ? 'bg-neon-green text-[#0A0A0F]' : 'border border-cyber-border bg-cyber-elevated text-[#64748B]'
                }`}>
                  {selected ? <Check size={12} /> : <Plus size={12} />}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-sm font-medium text-[#F1F1F3]">{plant.name}</span>
                    {plant.flowering && <Flower2 size={10} className="shrink-0 text-neon-pink" />}
                  </div>
                  <div className="mt-0.5 flex gap-2 text-[10px] text-[#64748B]">
                    <span>馃尅 {plant.temp_ideal_min_c}-{plant.temp_ideal_max_c}掳C</span>
                    <span>鈽€锔?{plant.light_category}</span>
                    <span>馃挧 {plant.humidity_ideal_min}-{plant.humidity_ideal_max}%</span>
                  </div>
                </div>
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
