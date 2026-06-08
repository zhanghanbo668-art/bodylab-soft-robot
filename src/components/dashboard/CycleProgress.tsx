import { motion } from 'framer-motion';

interface Props {
  phase: 'inflating' | 'monitoring' | 'deflating';
  cycleTime: number; cyclePeriod: number;
}

const PHASE_INFO = {
  inflating: { label: 'Inflating', bar: 'bg-[#4ADE80]', text: 'text-[#4ADE80]' },
  monitoring: { label: '稳定中', bar: 'bg-[#A78BFA]', text: 'text-[#A78BFA]' },
  deflating: { label: 'Deflating', bar: 'bg-[#EC4899]', text: 'text-[#EC4899]' },
};

const PHASES = [
  { label: '充气', key: 'inflating' },
  { label: '保持', key: 'monitoring' },
  { label: '放气', key: 'deflating' },
  { label: '休息', key: 'rest' },
];

export function CycleProgress({ phase, cycleTime, cyclePeriod }: Props) {
  const pct = ((cycleTime % cyclePeriod) / cyclePeriod) * 100;
  const info = PHASE_INFO[phase];

  return (
    <div className="card-base p-4 space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-[#F1F1F3]">充气循环</span>
        <span className={`text-xs font-semibold ${info.text} bg-[rgba(74,222,128,0.1)] px-2.5 py-1 rounded-full border border-[rgba(74,222,128,0.15)]`}>
          {info.label}
        </span>
      </div>

      {/* Progress bar */}
      <div className="relative h-2.5 bg-[#1A1A24] rounded-full overflow-hidden">
        <motion.div
          className={`absolute inset-y-0 left-0 rounded-full ${info.bar}`}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        />
      </div>

      {/* Phase markers */}
      <div className="flex justify-between">
        {PHASES.map((p) => (
          <div key={p.key} className="flex flex-col items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[#64748B]/50" />
            <span className="text-[10px] text-[#64748B]">{p.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
