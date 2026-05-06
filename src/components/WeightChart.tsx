'use client';

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import { format, parseISO } from 'date-fns';

export default function WeightChart({ data }: { data: any[] }) {
  if (!data || data.length === 0) {
    return (
      <div className="w-full h-full flex items-center justify-center text-neutral-500">
        No weight data logged yet.
      </div>
    );
  }

  // Format data for Recharts
  const formattedData = data.map((d) => ({
    ...d,
    formattedDate: format(parseISO(d.date), 'MMM d'),
  }));

  // Calculate domain for Y axis to make it dynamic and zoom in on changes
  const weights = data.map(d => Number(d.weight));
  const minWeight = Math.min(...weights);
  const maxWeight = Math.max(...weights);
  const diff = maxWeight - minWeight;
  const padding = diff < 2 ? 2 : Math.ceil(diff * 0.2); // Adding padding top and bottom

  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={formattedData} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id="colorWeight" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#262626" />
        <XAxis 
          dataKey="formattedDate" 
          stroke="#737373" 
          tick={{ fill: '#737373', fontSize: 12 }} 
          tickLine={false} 
          axisLine={false}
          dy={10}
        />
        <YAxis 
          domain={[minWeight - padding, maxWeight + padding]} 
          stroke="#737373" 
          tick={{ fill: '#737373', fontSize: 12 }} 
          tickLine={false} 
          axisLine={false}
          tickFormatter={(value) => value.toFixed(1)}
        />
        <Tooltip 
          contentStyle={{ backgroundColor: '#171717', border: '1px solid #262626', borderRadius: '12px' }}
          itemStyle={{ color: '#e5e5e5' }}
          labelStyle={{ color: '#a3a3a3', marginBottom: '4px' }}
        />
        <Area
          type="monotone"
          dataKey="weight"
          stroke="#6366f1"
          strokeWidth={3}
          fillOpacity={1}
          fill="url(#colorWeight)"
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
