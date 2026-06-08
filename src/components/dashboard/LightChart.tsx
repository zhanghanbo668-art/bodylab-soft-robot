import { memo, useMemo } from 'react';
import { ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import type { MonitoringDataPoint } from '@/types';

interface Props { data: MonitoringDataPoint[]; }

const fmtTime = (ts: string) => new Date(ts).toLocaleTimeString();

export const LightChart = memo(function LightChart({ data }: Props) {
  const chartData = useMemo(() =>
    data.map((d) => ({ time: fmtTime(d.timestamp), light: d.light_lux })).reverse().slice(-60),
  [data]);

  return (
    <div className="card-base p-4">
      <h3 className="text-sm font-semibold text-[#F1F1F3] mb-3">Light (lux) (lux)</h3>
      <ResponsiveContainer width="100%" height={160}>
        <ComposedChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#222231" />
          <XAxis dataKey="time" tick={{ fill: '#64748B', fontSize: 10 }} interval="preserveStartEnd" />
          <YAxis tick={{ fill: '#64748B', fontSize: 10 }} />
          <Tooltip contentStyle={{ background: '#12121A', border: '1px solid #1E1E2A', borderRadius: 12, fontSize: 12, color: '#F1F1F3' }} />
          <ReferenceLine y={5000} stroke="#4ADE80" strokeDasharray="3 3" label={{ value: '植物最低', fill: '#4ADE80', fontSize: 10, position: 'right' }} />
          <Bar dataKey="light" fill="#FFA726" fillOpacity={0.4} radius={[2, 2, 0, 0]} />
          <Line type="monotone" dataKey="light" stroke="#FFA726" strokeWidth={1.5} dot={false} />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
});
