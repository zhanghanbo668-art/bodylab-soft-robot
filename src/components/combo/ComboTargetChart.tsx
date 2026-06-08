import { motion } from 'framer-motion';
import { Target, Thermometer, Sun, Droplets } from 'lucide-react';
import type { ComboTarget } from '@/types';

interface Props {
  target: ComboTarget;
}

function Gauge({ value, range, unit, icon, color }: { value: number; range: { min: number; max: number }; unit: string; icon: React.ReactNode; color: string; }) {
  const span = range.max - range.min || 1;
  const ratio = Math.max(0, Math.min(1, (value - range.min) / span));

  return (
    <div className="rounded-2xl border border-cyber-border bg-cyber-card p-4 text-center">
      <div className="mb-3 flex items-center justify-center gap-1.5 text-[#94A3B8]">{icon}<span className="text-xs font-medium">{unit}</span></div>
      <div className="relative mb-2 h-2.5 overflow-hidden rounded-full bg-cyber-elevated">
        <div className="absolute inset-0 flex">
          <div className="h-full bg-neon-pink/15" style={{ width: '25%' }} />
          <div className="h-full bg-neon-purple/15" style={{ width: '25%' }} />
          <div className="h-full bg-neon-green/20" style={{ width: '25%' }} />
          <div className="h-full bg-neon-purple/15" style={{ width: '15%' }} />
          <div className="h-full bg-neon-pink/15" style={{ width: '10%' }} />
        </div>
        <div className="absolute top-0 h-2.5 w-2 rounded-full border-2 border-[#0A0A0F] shadow-[0_0_12px_currentColor]" style={{ left: `${ratio * 100}%`, transform: 'translateX(-50%)', backgroundColor: color, color }} />
      </div>
      <div className="text-xl font-bold text-[#F1F1F3]">{unit === 'lux' ? value.toLocaleString() : value}<span className="ml-0.5 text-xs font-normal text-[#64748B]">{unit}</span></div>
      <div className="mt-0.5 text-[10px] text-[#64748B]">Range: {range.min}-{range.max} {unit}</div>
    </div>
  );
}

export function ComboTargetChart({ target }: Props) {
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="card-base space-y-3 p-4">
      <h4 className="flex items-center gap-2 text-sm font-semibold text-[#F1F1F3]">
        <Target size={14} className="text-neon-green" />
        Composite target parameters
      </h4>

      <div className="grid grid-cols-3 gap-3">
        <Gauge value={target.tempC} range={target.tempRange} unit="C" icon={<Thermometer size={14} />} color="#EC4899" />
        <Gauge value={target.humidity} range={target.humidityRange} unit="%" icon={<Droplets size={14} />} color="#4ADE80" />
        <Gauge value={target.lightLux} range={target.lightRange} unit="lux" icon={<Sun size={14} />} color="#A78BFA" />
      </div>

      <div className="grid grid-cols-3 gap-2 text-center text-[10px] text-[#64748B]">
        <div>Dominant category<div className="mt-0.5 text-xs font-semibold text-neon-green">{target.dominantCategory}</div></div>
        <div>Watering cadence<div className="mt-0.5 text-xs font-semibold text-neon-pink">Every {target.wateringIntervalDays} days</div></div>
        <div>Soil pH<div className="mt-0.5 text-xs font-semibold text-neon-purple">{target.soilPhRange.min}-{target.soilPhRange.max}</div></div>
      </div>
    </motion.div>
  );
}
