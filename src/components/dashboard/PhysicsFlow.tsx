import { ArrowRight, Leaf, Sun } from 'lucide-react';

interface Props {
  volumes: [number, number, number];
  airflows: [number, number, number];
  temps: [number, number, number];
  ambient: number;
  solar_heat: number;
}

const AIRBAG_META = [
  { id: 1, name: 'Airbag 1', labelColor: 'text-[#4ADE80]', nodeBg: 'rgba(74,222,128,0.1)', nodeText: '#4ADE80' },
  { id: 2, name: 'Airbag 2', labelColor: 'text-[#EC4899]', nodeBg: 'rgba(236,72,153,0.1)', nodeText: '#EC4899' },
  { id: 3, name: 'Airbag 3', labelColor: 'text-[#A78BFA]', nodeBg: 'rgba(167,139,250,0.1)', nodeText: '#A78BFA' },
];

function Node({ label, value, nodeBg, nodeText }: { label: string; value: string; nodeBg?: string; nodeText?: string }) {
  return (
    <div className="flex flex-col items-center whitespace-nowrap rounded-lg border border-[#1E1E2A] bg-[#12121A] px-2 py-1 text-center shadow-lg" style={{ boxShadow: '0 0 18px rgba(0,0,0,0.16)' }}>
      <span className="text-[10px] leading-tight text-[#64748B] opacity-70">{label}</span>
      <span className="mt-[2px] font-mono text-xs font-semibold leading-tight" style={{ color: nodeText || '#F1F1F3' }}>{value}</span>
    </div>
  );
}

export function PhysicsFlow({ volumes, airflows, temps, ambient, solar_heat }: Props) {
  return (
    <div className="rounded-xl border border-[#1E1E2A] bg-[#12121A] p-5">
      <div className="mb-4 flex items-center gap-2">
        <Leaf size={16} className="text-[#4ADE80]" />
        <h3 className="text-sm font-semibold text-[#F1F1F3]">Physics Flow</h3>
      </div>

      <div>
        {AIRBAG_META.map((bag, i) => (
          <div key={bag.id} className="mb-2 flex items-center gap-1.5 overflow-x-auto pb-1">
            <span className={`w-16 shrink-0 text-xs font-semibold ${bag.labelColor}`}>{bag.name}</span>
            <ArrowRight size={11} className="shrink-0 text-[#64748B]" />
            <Node label="Volume" value={`${volumes[i].toFixed(1)} L`} nodeBg={bag.nodeBg} nodeText={bag.nodeText} />
            <ArrowRight size={11} className="shrink-0 text-[#64748B]" />
            <Node label="Airflow" value={`${airflows[i].toFixed(1)} m3/h`} nodeBg={bag.nodeBg} nodeText={bag.nodeText} />
            <ArrowRight size={11} className="shrink-0 text-[#64748B]" />
            <Node label="Local Temp" value={`${temps[i].toFixed(1)} C`} nodeBg={bag.nodeBg} nodeText={bag.nodeText} />
            <ArrowRight size={11} className="shrink-0 text-[#64748B]" />
            <span className="font-mono text-[13px] leading-none text-[#64748B]">+</span>
            {i === 1 && (
              <div
                className="flex flex-col items-center whitespace-nowrap rounded-lg border border-[rgba(74,222,128,0.25)] px-3 py-1.5 text-center shadow-lg"
                style={{ background: 'rgba(74,222,128,0.08)', boxShadow: '0 0 16px rgba(74,222,128,0.2)' }}
              >
                <span className="text-[10px] leading-tight text-[#64748B]">Ambient control</span>
                <span className="mt-[2px] font-mono text-xs font-semibold leading-tight text-[#4ADE80]">{ambient.toFixed(1)} C</span>
              </div>
            )}
          </div>
        ))}

        <div className="mt-1 flex items-center gap-1.5 border-t border-[#1E1E2A] pt-2">
          <div className="flex w-16 shrink-0 items-center gap-1 text-xs text-[#64748B]">
            <Sun size={11} className="text-[#EC4899]" />
            <span>Solar</span>
          </div>
          <ArrowRight size={11} className="shrink-0 text-[#64748B]" />
          <Node label="Heat" value={`${solar_heat.toFixed(0)} W`} nodeBg="rgba(236,72,153,0.1)" nodeText="#EC4899" />
          <ArrowRight size={11} className="shrink-0 text-[#64748B]" />
          <span className="text-xs font-semibold text-[#64748B]">Micro-heating path</span>
        </div>
      </div>
    </div>
  );
}
