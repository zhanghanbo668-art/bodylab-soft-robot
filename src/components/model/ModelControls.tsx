import { Eye, EyeOff, Maximize2 } from 'lucide-react';

interface Props {
  layers: {
    rod: boolean;
    membrane: boolean;
    airbags: boolean;
    airbag1: boolean;
    airbag2: boolean;
    airbag3: boolean;
  };
  onToggle: (layer: keyof Props['layers']) => void;
  onPresetView: (view: 'front' | 'side' | 'top') => void;
}

export function ModelControls({ layers, onToggle, onPresetView }: Props) {
  return (
    <div className="space-y-3">
      <div className="card-base p-3">
        <h3 className="mb-2 text-xs font-semibold text-[#F1F1F3]">Layer controls</h3>
        {[
          { key: 'rod' as const, label: 'Fiberglass rods', color: '#4ADE80' },
          { key: 'membrane' as const, label: 'Membrane shell', color: '#EC4899' },
          { key: 'airbags' as const, label: 'Airbags 1/2/3', color: '#A78BFA' },
        ].map(({ key, label, color }) => (
          <button key={key} onClick={() => onToggle(key)} className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-xs transition-colors hover:bg-cyber-elevated">
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: layers[key] ? color : '#40404f' }} />
            <span className={layers[key] ? 'text-[#F1F1F3]' : 'text-[#64748B]'}>{label}</span>
            <span className="ml-auto">{layers[key] ? <Eye size={13} className="text-[#94A3B8]" /> : <EyeOff size={13} className="text-[#64748B]" />}</span>
          </button>
        ))}

        <div className="ml-4 mt-1 space-y-0.5 border-l-2 border-cyber-border pl-3">
          {([
            { key: 'airbag1' as const, label: 'Airbag #1', color: '#4ADE80' },
            { key: 'airbag2' as const, label: 'Airbag #2', color: '#EC4899' },
            { key: 'airbag3' as const, label: 'Airbag #3', color: '#A78BFA' },
          ] as const).map(({ key, label, color }) => {
            const active = layers.airbags && layers[key];
            return (
              <button key={key} onClick={() => onToggle(key)} className="flex w-full items-center gap-2 rounded-lg px-2 py-1 text-xs transition-colors hover:bg-cyber-elevated">
                <span className="h-2.5 w-2.5 rounded-full transition-opacity" style={{ backgroundColor: active ? color : '#40404f', opacity: active ? 1 : 0.5 }} />
                <span className={active ? 'text-[#F1F1F3]' : 'text-[#64748B]'}>{label}</span>
                <span className={`ml-auto text-[11px] ${active ? 'text-neon-green' : 'text-[#64748B]'}`}>{active ? 'ON' : 'OFF'}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="card-base p-3">
        <h3 className="mb-2 text-xs font-semibold text-[#F1F1F3]">Preset views</h3>
        <div className="flex gap-1.5">
          {(['front', 'side', 'top'] as const).map((view) => (
            <button key={view} onClick={() => onPresetView(view)} className="flex-1 rounded-lg border border-cyber-border bg-cyber-elevated py-1.5 text-xs font-medium text-[#94A3B8] transition-colors hover:border-neon-green/20 hover:text-[#F1F1F3]">
              <Maximize2 size={12} className="mr-1 inline" />
              {view === 'front' ? 'Front' : view === 'side' ? 'Side' : 'Top'}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
