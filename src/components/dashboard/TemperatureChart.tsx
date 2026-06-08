import { memo, useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, ReferenceLine } from 'recharts';
import type { MonitoringDataPoint } from '@/types';

interface Props {
  data: MonitoringDataPoint[];
  simulationStartTime: number | null;
}

const COLORS = {
  airbag1: '#4ADE80',
  airbag2: '#EC4899',
  airbag3: '#A78BFA',
  ambient: '#94A3B8',
};

const fmtElapsed = (sec: number) => `${Math.round(sec)}s`;

export const TemperatureChart = memo(function TemperatureChart({ data, simulationStartTime }: Props) {
  const chartData = useMemo(() => {
    if (!simulationStartTime || data.length === 0) return [];
    const withElapsed: { elapsed: number; t1: number; t2: number; t3: number; ambient: number }[] = [];

    for (const d of data) {
      const elapsed = (new Date(d.timestamp).getTime() - simulationStartTime) / 1000;
      if (elapsed < 0) continue;
      withElapsed.push({
        elapsed: Math.round(elapsed * 10) / 10,
        t1: d.airbags[0].internal_temp_c,
        t2: d.airbags[1].internal_temp_c,
        t3: d.airbags[2].internal_temp_c,
        ambient: d.ambient_temp_c,
      });
    }

    withElapsed.sort((a, b) => a.elapsed - b.elapsed);
    const maxElapsed = withElapsed[withElapsed.length - 1].elapsed;
    const minElapsed = Math.max(0, maxElapsed - 90);
    return withElapsed.filter((d) => d.elapsed >= minElapsed);
  }, [data, simulationStartTime]);

  const yDomain: [number, number] = useMemo(() => {
    if (chartData.length === 0) return [10, 30];
    const allTemps = chartData.flatMap((d) => [d.t1, d.t2, d.t3, d.ambient]);
    const minTemp = Math.min(...allTemps);
    const maxTemp = Math.max(...allTemps);
    const range = Math.max(0.5, maxTemp - minTemp);
    const pad = range * 0.2;
    return [Math.floor((minTemp - pad) * 10) / 10, Math.ceil((maxTemp + pad) * 10) / 10];
  }, [chartData]);

  if (chartData.length === 0) {
    return (
      <div className="flex h-[200px] items-center justify-center rounded-xl border border-[#1E1E2A] bg-[#12121A]">
        <div className="text-center">
          <p className="mb-1 text-2xl text-[#64748B]">Temp</p>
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
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#222231" />
            <XAxis dataKey="elapsed" tickFormatter={fmtElapsed} tick={{ fill: '#64748B', fontSize: 10 }} type="number" domain={['dataMin', 'dataMax']} minTickGap={30} />
            <YAxis tick={{ fill: '#64748B', fontSize: 10 }} domain={yDomain} />
            <Tooltip contentStyle={{ background: '#12121A', border: '1px solid #1E1E2A', borderRadius: 12, fontSize: 12, color: '#F1F1F3' }} labelFormatter={fmtElapsed} />
            <Legend wrapperStyle={{ fontSize: 11, color: '#94A3B8' }} />
            <ReferenceLine y={0} stroke="transparent" />
            <Line type="monotone" dataKey="t1" stroke={COLORS.airbag1} strokeWidth={2.5} dot={false} name="Airbag 1" animationDuration={400} />
            <Line type="monotone" dataKey="t2" stroke={COLORS.airbag2} strokeWidth={2.5} dot={false} name="Airbag 2" animationDuration={400} />
            <Line type="monotone" dataKey="t3" stroke={COLORS.airbag3} strokeWidth={2.5} dot={false} name="Airbag 3" animationDuration={400} />
            <Line type="monotone" dataKey="ambient" stroke={COLORS.ambient} strokeWidth={2} strokeDasharray="6 4" dot={false} name="Ambient" animationDuration={400} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
});
