import { motion } from 'framer-motion';
import type { AirbagState } from '@/types';

interface Props {
  data: AirbagState;
}

const CARD_STYLES: Record<1 | 2 | 3, { border: string; badge: string; accent: string }> = {
  1: { border: 'border-l-neon-green', badge: 'bg-neon-green/15 text-neon-green border border-neon-green/30', accent: 'text-neon-green' },
  2: { border: 'border-l-neon-pink', badge: 'bg-neon-pink/15 text-neon-pink border border-neon-pink/30', accent: 'text-neon-pink' },
  3: { border: 'border-l-neon-purple', badge: 'bg-neon-purple/15 text-neon-purple border border-neon-purple/30', accent: 'text-neon-purple' },
};

const MODE_LABELS: Record<string, { label: string; className: string }> = {
  inflating: { label: 'Inflating', className: 'border-neon-green/35 bg-neon-green/12 text-neon-green' },
  deflating: { label: 'Deflating', className: 'border-neon-pink/35 bg-neon-pink/12 text-neon-pink' },
  monitoring: { label: 'Monitoring', className: 'border-neon-purple/30 bg-neon-purple/10 text-neon-purple' },
};

function pressureColor(pressurePa: number, targetPa: number, accent: string): string {
  if (targetPa <= 0) return accent;
  const ratio = pressurePa / targetPa;
  if (ratio < 0.85) return 'text-neon-purple';
  if (ratio > 1.15) return 'text-neon-pink';
  return accent;
}

export function AirbagCard({ data }: Props) {
  const style = CARD_STYLES[data.id];
  const mode = MODE_LABELS[data.mode] ?? MODE_LABELS.monitoring;
  const pColor = pressureColor(data.pressure_pa, data.target_pressure_pa, style.accent);

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: data.id * 0.08 }} className={`card-base border-l-4 p-4 ${style.border}`}>
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold ${style.badge}`}>{data.id}</span>
          <span className="text-sm font-semibold text-[#F1F1F3]">Airbag {data.id}</span>
        </div>
        <span className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${mode.className}`}>{mode.label}</span>
      </div>

      <div className="mb-3">
        <div className="text-[10px] font-medium text-[#64748B]">Pressure</div>
        <div className={`text-2xl font-mono font-semibold ${pColor}`}>
          {data.pressure_pa.toFixed(1)}
          <span className="ml-0.5 text-[11px] text-[#64748B]">Pa</span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div><div className="text-[10px] font-medium text-[#64748B]">Volume</div><div className="text-base font-mono font-semibold text-[#F1F1F3]">{data.volume_liters.toFixed(1)}<span className="ml-0.5 text-[10px] text-[#64748B]">L</span></div></div>
        <div><div className="text-[10px] font-medium text-[#64748B]">Temp</div><div className="text-base font-mono font-semibold text-neon-pink">{data.internal_temp_c.toFixed(1)}<span className="ml-0.5 text-[10px] text-[#64748B]">C</span></div></div>
        <div><div className="text-[10px] font-medium text-[#64748B]">Airflow</div><div className="text-base font-mono font-semibold text-[#F1F1F3]">{data.airflow_m3h.toFixed(1)}<span className="ml-0.5 text-[10px] text-[#64748B]">m3/h</span></div></div>
      </div>

      <div className="mt-2 flex justify-between border-t border-cyber-border pt-2 text-[10px] text-[#64748B]">
        <span>Target {data.target_pressure_pa.toFixed(1)} Pa</span>
      </div>
    </motion.div>
  );
}
