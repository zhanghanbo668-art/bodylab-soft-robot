import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import type { Trend } from '@/types';

interface Props {
  label: string; value: string | number; unit: string;
  trend: Trend; icon: React.ReactNode; color: 'cyan' | 'emerald' | 'amber';
}

export function StatCard({ label, value, unit, trend, icon }: Props) {
  const TrendIcon = trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : Minus;
  const trendColor = trend === 'up' ? 'text-neon-green' : trend === 'down' ? 'text-neon-pink' : 'text-[#94A3B8]';

  return (
    <div className="card-base p-4">
      <div className="mb-2 flex items-center justify-between">
        <span className="text-xs font-medium text-[#64748B]">{label}</span>
        <span className="text-[#94A3B8]">{icon}</span>
      </div>
      <div className="flex items-baseline gap-1">
        <span className="text-xl font-mono font-semibold text-[#F1F1F3]">{value}</span>
        <span className="text-xs text-[#64748B]">{unit}</span>
      </div>
      <div className={`mt-1.5 flex items-center gap-1 text-xs ${trendColor}`}>
        <TrendIcon size={12} />
        <span>{trend === 'up' ? '涓婂崌' : trend === 'down' ? '涓嬮檷' : '绋冲畾'}</span>
      </div>
    </div>
  );
}
