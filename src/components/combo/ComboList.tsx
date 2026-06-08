import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Trash2, Leaf, ChevronRight, Layers, Clock } from 'lucide-react';
import type { PlantCombo } from '@/types';

interface Props {
  combos: PlantCombo[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onCreate: (name: string) => string;
  onDelete: (id: string) => void;
}

export function ComboList({ combos, activeId, onSelect, onCreate, onDelete }: Props) {
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState('');

  const handleCreate = () => {
    if (!name.trim()) return;
    const id = onCreate(name.trim());
    setName('');
    setShowCreate(false);
    onSelect(id);
  };

  return (
    <div className="space-y-2 md:w-60 shrink-0">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-1.5 text-sm font-semibold text-[#F1F1F3]">
          <Layers size={15} className="text-neon-green" />
          妞嶇墿鎼厤
        </h2>
        <button onClick={() => setShowCreate(true)} className="rounded-lg p-1.5 text-neon-green transition-colors hover:bg-neon-green/10" title="鏂板缓鎼厤">
          <Plus size={16} />
        </button>
      </div>

      {showCreate && (
        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="card-base rounded-xl p-3">
          <input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') handleCreate(); if (e.key === 'Escape') setShowCreate(false); }}
            placeholder="鎼厤鍚嶇О..."
            className="cyber-input w-full rounded-lg px-2.5 py-1.5 text-sm"
          />
          <div className="flex gap-2">
            <button onClick={handleCreate} className="flex-1 rounded-lg bg-neon-green py-1.5 text-xs font-semibold text-[#0A0A0F] shadow-neon-green">
              鍒涘缓
            </button>
            <button onClick={() => setShowCreate(false)} className="rounded-lg border border-cyber-border px-3 py-1.5 text-xs text-[#94A3B8] hover:border-neon-pink/30 hover:text-[#F1F1F3]">
              鍙栨秷
            </button>
          </div>
        </motion.div>
      )}

      <div className="max-h-[60vh] space-y-1.5 overflow-y-auto">
        {combos.length === 0 ? (
          <p className="py-6 text-center text-xs text-[#64748B]">鏆傛棤鎼厤锛岀偣鍑?+ 鍒涘缓</p>
        ) : (
          combos.map((combo) => {
            const isActive = combo.id === activeId;
            const timeLabel = new Date(combo.updatedAt).toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' });
            return (
              <motion.button
                key={combo.id}
                layout
                onClick={() => onSelect(combo.id)}
                className={`group relative w-full rounded-xl border p-3 text-left transition-all ${
                  isActive
                    ? 'border-neon-green/35 bg-neon-green/10 text-[#F1F1F3] shadow-neon-green'
                    : 'bg-cyber-card border-cyber-border text-[#F1F1F3] hover:border-neon-green/20'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="truncate pr-2 text-sm font-semibold">{combo.name}</span>
                  <ChevronRight size={14} className={`shrink-0 transition-transform ${isActive ? 'rotate-90 text-neon-green' : 'text-[#64748B] group-hover:text-neon-green'}`} />
                </div>
                <div className={`mt-1.5 flex items-center gap-2 text-xs ${isActive ? 'text-[#94A3B8]' : 'text-[#64748B]'}`}>
                  <span className="flex items-center gap-1"><Leaf size={11} />{combo.plants.length} 绉?</span>
                  <span className="flex items-center gap-1"><Clock size={11} />{timeLabel}</span>
                </div>
                {!isActive && (
                  <button onClick={(e) => { e.stopPropagation(); onDelete(combo.id); }} className="absolute right-2 top-2 rounded-lg p-1 opacity-0 transition-all group-hover:opacity-100 hover:bg-neon-pink/10 hover:text-neon-pink">
                    <Trash2 size={13} />
                  </button>
                )}
              </motion.button>
            );
          })
        )}
      </div>
    </div>
  );
}
