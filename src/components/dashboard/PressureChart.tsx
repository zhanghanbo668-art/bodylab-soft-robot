import { memo, useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import type { MonitoringDataPoint } from '@/types';

interface Props {
  data: MonitoringDataPoint[];
  simulationStartTime: number | null;
}

const COLORS = {
  airbag1: '#4ADE80',
  airbag2: '#EC4899',
  airbag3: '#A78BFA',
};

const fmtElapsed = (sec: number) => `${Math.round(sec)}s`;

export const PressureChart = memo(function PressureChart({ data, simulationStartTime }: Props) {
  const chartData = useMemo(() => {
    if (!simulationStartTime || data.length === 0) return [];
    const withElapsed: { elapsed: number; p1: number; p2: number; p3: number }[] = [];

    for (const d of data) {
      const elapsed = (new Date(d.timestamp).getTime() - simulationStartTime) / 1000;
      if (elapsed < 0) continue;
      withElapsed.push({
        elapsed: Math.round(elapsed * 10) / 10,
        p1: d.airbags[0].pressure_pa,
        p2: d.airbags[1].pressure_pa,
        p3: d.airbags[2].pressure_pa,
      });
    }

    withElapsed.sort((a, b) => a.elapsed - b.elapsed);
    const maxElapsed = withElapsed[withElapsed.length - 1].elapsed;
    const minElapsed = Math.max(0, maxElapsed - 90);
    return withElapsed.filter((d) => d.elapsed >= minElapsed);
  }, [data, simulationStartTime]);

  if (chartData.length === 0) {
    return (
      <div className="flex h-[200px] items-center justify-center rounded-xl border border-[#1E1E2A] bg-[#12121A]">
        <div className="text-center">
          <p className="mb-1 text-2xl text-[#64748B]">Chart</p>
          <p className="text-sm text-[#64748B]">Waiting for data...</p>
          <p className="mt-1 text-xs text-[#64748B]">The chart will fill once monitoring starts.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="w-full" style={{ height: 220 }}>
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="presGrad1" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={COLORS.airbag1} stopOpacity={0.28} />
                <stop offset="100%" stopColor={COLORS.airbag1} stopOpacity={0} />
              </linearGradient>
              <linearGradient id="presGrad2" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={COLORS.airbag2} stopOpacity={0.22} />
                <stop offset="100%" stopColor={COLORS.airbag2} stopOpacity={0} />
              </linearGradient>
              <linearGradient id="presGrad3" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={COLORS.airbag3} stopOpacity={0.22} />
                <stop offset="100%" stopColor={COLORS.airbag3} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#222231" />
            <XAxis dataKey="elapsed" tickFormatter={fmtElapsed} tick={{ fill: '#64748B', fontSize: 10 }} type="number" domain={['dataMin', 'dataMax']} minTickGap={30} />
            <YAxis tick={{ fill: '#64748B', fontSize: 10 }} domain={['auto', 'auto']} />
            <Tooltip
              contentStyle={{ background: '#12121A', border: '1px solid #1E1E2A', borderRadius: 12, fontSize: 12, color: '#F1F1F3' }}
              labelFormatter={fmtElapsed}
              formatter={(value: number) => [`${value.toFixed(2)} Pa`, undefined]}
            />
            <Legend wrapperStyle={{ fontSize: 11, color: '#94A3B8' }} />
            <Area type="monotone" dataKey="p1" stroke={COLORS.airbag1} strokeWidth={2.5} fill="url(#presGrad1)" name="Airbag 1" dot={false} animationDuration={400} />
            <Area type="monotone" dataKey="p2" stroke={COLORS.airbag2} strokeWidth={2.5} fill="url(#presGrad2)" name="Airbag 2" dot={false} animationDuration={400} />
            <Area type="monotone" dataKey="p3" stroke={COLORS.airbag3} strokeWidth={2.5} fill="url(#presGrad3)" name="Airbag 3" dot={false} animationDuration={400} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
});
