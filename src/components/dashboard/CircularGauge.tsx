import { motion } from 'framer-motion';

interface Props {
  value: number; max: number; label: string; unit: string;
  color: 'forest' | 'earth' | 'sage'; size?: number;
}

const COLORS = {
  forest: { stroke: '#4ADE80', bg: 'rgba(74,222,128,0.08)', text: 'text-neon-green' },
  earth: { stroke: '#EC4899', bg: 'rgba(236,72,153,0.08)', text: 'text-neon-pink' },
  sage: { stroke: '#A78BFA', bg: 'rgba(167,139,250,0.08)', text: 'text-neon-purple' },
};

export function CircularGauge({ value, max, label, unit, color, size = 100 }: Props) {
  const pct = Math.min(100, (value / max) * 100);
  const radius = (size - 8) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - pct / 100);
  const c = COLORS[color];

  return (
    <div className="flex flex-col items-center gap-1.5">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={size / 2} cy={size / 2} r={radius} fill="#12121A" stroke={c.bg} strokeWidth="6" />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={c.stroke}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 1, ease: 'easeOut' }}
          style={{ filter: 'drop-shadow(0 0 6px rgba(74,222,128,0.4))', transform: 'rotate(-90deg)', transformOrigin: 'center' }}
        />
        <text x={size / 2} y={size / 2 - 4} textAnchor="middle" dominantBaseline="central" className="fill-[#F1F1F3] font-mono text-sm font-semibold">
          {value.toFixed(1)}
        </text>
        <text x={size / 2} y={size / 2 + 14} textAnchor="middle" className="fill-[#64748B] text-[10px]">
          {unit}
        </text>
      </svg>
      <span className={`text-xs font-medium ${c.text}`}>{label}</span>
    </div>
  );
}
