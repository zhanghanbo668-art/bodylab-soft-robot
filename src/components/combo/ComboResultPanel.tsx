import { motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Heart, Thermometer, Sun, Droplets } from 'lucide-react';
import type { ComboResult, RangeOverlap, ConflictPair } from '@/types';

interface Props {
  result: ComboResult;
  onApply: () => void;
}

const DIM_ICONS: Record<string, React.ReactNode> = {
  temperature: <Thermometer size={14} />,
  humidity: <Droplets size={14} />,
  light: <Sun size={14} />,
};

const DIM_LABELS: Record<string, string> = {
  temperature: 'Temperature',
  humidity: 'Humidity',
  light: 'Light',
};

function ScoreBadge({ score }: { score: number }) {
  const color = score >= 0.7 ? 'text-neon-green bg-neon-green/10' : score >= 0.4 ? 'text-neon-purple bg-neon-purple/10' : 'text-neon-pink bg-neon-pink/10';
  return <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${color}`}>{Math.round(score * 100)}%</span>;
}

function OverlapBar({ dim }: { dim: RangeOverlap }) {
  if (dim.ranges.length === 0) return null;
  const allValues = dim.ranges.flatMap((r) => [r.min, r.max]);
  const globalMin = Math.min(...allValues);
  const globalMax = Math.max(...allValues);
  const span = globalMax - globalMin || 1;

  return (
    <div className="space-y-1">
      {dim.ranges.map((r, idx) => {
        const leftPct = ((r.min - globalMin) / span) * 100;
        const widthPct = ((r.max - r.min) / span) * 100;
        const color = ['#4ADE80', '#EC4899', '#A78BFA'][idx % 3];
        return (
          <div key={r.plantId} className="flex items-center gap-2">
            <span className="w-14 truncate text-[10px] text-[#94A3B8]">{r.plantName}</span>
            <div className="relative h-4 flex-1 overflow-hidden rounded-full bg-cyber-elevated">
              <div className="absolute top-1 h-2 rounded-full" style={{ left: `${leftPct}%`, width: `${Math.max(2, widthPct)}%`, backgroundColor: color, opacity: 0.6 }} />
            </div>
            <span className="w-16 text-right text-[10px] text-[#64748B]">{r.min}-{r.max}{dim.unit}</span>
          </div>
        );
      })}
      {dim.overlap && (
        <div className="flex items-center gap-2">
          <span className="w-14 truncate text-[10px] font-semibold text-neon-green">Overlap</span>
          <div className="relative h-4 flex-1">
            <div className="absolute top-0.5 h-3 rounded-full border border-neon-green/50 bg-neon-green/25" style={{ left: `${((dim.overlap.min - globalMin) / span) * 100}%`, width: `${Math.max(2, ((dim.overlap.max - dim.overlap.min) / span) * 100)}%` }} />
          </div>
          <span className="w-16 text-right text-[10px] font-semibold text-neon-green">{dim.overlap.min}-{dim.overlap.max}{dim.unit}</span>
        </div>
      )}
    </div>
  );
}

function ConflictCard({ conflict }: { conflict: ConflictPair }) {
  const severityColor = conflict.severity >= 0.6 ? 'border-neon-pink/35 bg-neon-pink/10' : conflict.severity >= 0.3 ? 'border-neon-purple/35 bg-neon-purple/10' : 'border-cyber-border bg-cyber-elevated';

  return (
    <div className={`rounded-xl border p-2.5 text-xs ${severityColor}`}>
      <div className="flex items-start gap-2">
        <AlertTriangle size={14} className="mt-0.5 shrink-0 text-neon-pink" />
        <div>
          <span className="font-semibold text-[#F1F1F3]">{conflict.plantAName}</span>
          <span className="text-[#64748B]"> vs </span>
          <span className="font-semibold text-[#F1F1F3]">{conflict.plantBName}</span>
          <span className="ml-1 text-[#64748B]">({conflict.dimensions.map((d) => DIM_LABELS[d]).join(', ')} conflict)</span>
          <p className="mt-0.5 text-[#94A3B8]">{conflict.suggestion}</p>
        </div>
      </div>
    </div>
  );
}

export function ComboResultPanel({ result, onApply }: Props) {
  const overallPct = Math.round(result.overallScore * 100);
  const overallColor = overallPct >= 70 ? 'text-neon-green' : overallPct >= 40 ? 'text-neon-purple' : 'text-neon-pink';
  const overallBg = overallPct >= 70 ? 'bg-neon-green/10 border-neon-green/35' : overallPct >= 40 ? 'bg-neon-purple/10 border-neon-purple/35' : 'bg-neon-pink/10 border-neon-pink/35';
  const overallIcon = overallPct >= 70 ? <CheckCircle2 size={18} className="text-neon-green" /> : <AlertTriangle size={18} className={overallPct >= 40 ? 'text-neon-purple' : 'text-neon-pink'} />;
  const target = result.recommendedTargets;

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
      <div className={`rounded-2xl border p-4 ${overallBg}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {overallIcon}
            <span className="text-sm font-semibold text-[#F1F1F3]">Compatibility Score</span>
          </div>
          <span className={`text-2xl font-bold ${overallColor}`}>{overallPct}%</span>
        </div>

        <div className="mt-3 grid grid-cols-3 gap-2">
          {[
            { label: 'Target Temp', value: `${target.tempC} C`, range: `${target.tempRange.min}-${target.tempRange.max} C` },
            { label: 'Target Humidity', value: `${target.humidity}%`, range: `${target.humidityRange.min}-${target.humidityRange.max}%` },
            { label: 'Target Light', value: `${target.lightLux.toLocaleString()} lux`, range: `${target.lightRange.min.toLocaleString()}-${target.lightRange.max.toLocaleString()} lux` },
          ].map((t) => (
            <div key={t.label} className="rounded-xl border border-cyber-border bg-cyber-card p-2.5 text-center">
              <div className="text-[10px] text-[#64748B]">{t.label}</div>
              <div className="mt-0.5 text-base font-bold text-[#F1F1F3]">{t.value}</div>
              <div className="text-[10px] text-[#64748B]">{t.range}</div>
            </div>
          ))}
        </div>

        <div className="mt-2 flex justify-center gap-2 text-[10px] text-[#94A3B8]">
          <span>Watering every {target.wateringIntervalDays} days</span>
          <span>{target.wateringMlPerWeek} ml/week</span>
          <span>Soil pH {target.soilPhRange.min}-{target.soilPhRange.max}</span>
        </div>

        <button onClick={onApply} className="mt-3 w-full rounded-xl bg-neon-green py-2 text-xs font-semibold text-[#0A0A0F] shadow-neon-green">
          Apply target to simulation
        </button>
      </div>

      <div className="card-base space-y-3 p-4">
        <h4 className="flex items-center gap-2 text-sm font-semibold text-[#F1F1F3]">
          <Heart size={14} className="text-neon-pink" />
          Dimension overlap
        </h4>
        {result.dimensions.map((dim) => (
          <div key={dim.dimension} className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs font-medium text-[#94A3B8]">
                {DIM_ICONS[dim.dimension]}
                {DIM_LABELS[dim.dimension]}
              </span>
              <ScoreBadge score={dim.score} />
            </div>
            <OverlapBar dim={dim} />
          </div>
        ))}
      </div>

      {result.conflicts.length > 0 && (
        <div className="card-base space-y-2 border-neon-pink/20 p-4">
          <h4 className="flex items-center gap-2 text-sm font-semibold text-neon-pink">
            <AlertTriangle size={14} />
            Conflicts ({result.conflicts.length})
          </h4>
          {result.conflicts.map((c, i) => <ConflictCard key={`${c.plantA}-${c.plantB}-${i}`} conflict={c} />)}
        </div>
      )}

      {result.conflicts.length === 0 && result.plantCount >= 2 && (
        <div className="flex items-center gap-2 rounded-2xl border border-neon-green/35 bg-neon-green/10 p-3">
          <CheckCircle2 size={16} className="text-neon-green" />
          <span className="text-sm font-medium text-neon-green">All selected plants are compatible.</span>
        </div>
      )}
    </motion.div>
  );
}
