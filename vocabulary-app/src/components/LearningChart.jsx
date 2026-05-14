import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { MASTERY_LEVELS } from '../utils/mastery';

export function ChartContainer({ title, children }) {
  return (
    <div className="bg-surface-container-low border border-surface-variant rounded-2xl p-md restful-shadow flex flex-col h-full">
      <h3 className="text-headline-sm text-on-surface mb-md">{title}</h3>
      <div className="flex-1 min-h-[250px] w-full relative">
        {children}
      </div>
    </div>
  );
}

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-surface-container-high border border-surface-variant rounded-lg p-sm shadow-lg text-label-sm">
        <p className="text-on-surface font-bold mb-1">{label || payload[0].name}</p>
        {payload.map((entry, index) => (
          <p key={`item-${index}`} style={{ color: entry.color || entry.fill }}>
            {entry.name}: {entry.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export function BarChartWidget({ data, dataKey, color = '#7699a8', title }) {
  if (!data || data.length === 0) return <ChartContainer title={title}><div className="absolute inset-0 flex items-center justify-center text-outline text-label-sm">No data available</div></ChartContainer>;

  return (
    <ChartContainer title={title}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(150, 150, 150, 0.1)" />
          <XAxis dataKey="date" tick={{ fill: '#8f9193', fontSize: 12 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: '#8f9193', fontSize: 12 }} axisLine={false} tickLine={false} allowDecimals={false} />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(150, 150, 150, 0.1)' }} />
          <Bar dataKey={dataKey} fill={color} radius={[4, 4, 0, 0]} maxBarSize={40} />
        </BarChart>
      </ResponsiveContainer>
    </ChartContainer>
  );
}

export function LineChartWidget({ data, dataKey, color = '#4f6448', title }) {
  if (!data || data.length === 0) return <ChartContainer title={title}><div className="absolute inset-0 flex items-center justify-center text-outline text-label-sm">No data available</div></ChartContainer>;

  return (
    <ChartContainer title={title}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(150, 150, 150, 0.1)" />
          <XAxis dataKey="date" tick={{ fill: '#8f9193', fontSize: 12 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: '#8f9193', fontSize: 12 }} axisLine={false} tickLine={false} domain={[0, 100]} />
          <Tooltip content={<CustomTooltip />} />
          <Line type="monotone" dataKey={dataKey} name="Accuracy %" stroke={color} strokeWidth={3} dot={{ r: 4, fill: color }} activeDot={{ r: 6 }} />
        </LineChart>
      </ResponsiveContainer>
    </ChartContainer>
  );
}

export function DonutChartWidget({ data, title }) {
  const COLORS = {
    [MASTERY_LEVELS.NEW]: '#8f9193', // outline
    [MASTERY_LEVELS.LEARNING]: '#4f6448', // secondary
    [MASTERY_LEVELS.FAMILIAR]: '#ac8f73', // tertiary
    [MASTERY_LEVELS.MASTERED]: '#7699a8' // primary
  };

  const chartData = Object.entries(data)
    .filter(([_, value]) => value > 0)
    .map(([name, value]) => ({ name, value }));

  if (chartData.length === 0) return <ChartContainer title={title}><div className="absolute inset-0 flex items-center justify-center text-outline text-label-sm">No words saved yet</div></ChartContainer>;

  return (
    <ChartContainer title={title}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={chartData}
            cx="50%"
            cy="50%"
            innerRadius="60%"
            outerRadius="90%"
            paddingAngle={5}
            dataKey="value"
            stroke="none"
          >
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[entry.name]} />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
        </PieChart>
      </ResponsiveContainer>
    </ChartContainer>
  );
}
