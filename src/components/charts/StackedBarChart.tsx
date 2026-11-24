"use client";

import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ChartLegend, ChartTooltip, SeriesSpec } from "./ChartParts";
import { useChartPalette } from "./chartPalette";

type Row = Record<string, string | number | undefined>;

interface StackedBarChartProps {
  data: Row[];
  categoryKey: string;
  series: SeriesSpec[];
  unit: string;
  height?: number;
}

// A segment gets a rounded end only where nothing is stacked after it in its row.
function endsEveryRow(data: Row[], series: SeriesSpec[], index: number): boolean {
  const filled = (row: Row, key: string) => Number(row[key] ?? 0) > 0;
  const later = series.slice(index + 1);
  return data.every((row) => !filled(row, series[index].key) || later.every((item) => !filled(row, item.key)));
}

// Horizontal stacked bars; a surface-colored stroke leaves a 2px gap between segments.
export function StackedBarChart({ data, categoryKey, series, unit, height = 200 }: StackedBarChartProps) {
  const palette = useChartPalette();
  const tick = { fill: palette.muted, fontSize: 12 };

  return (
    <div>
      <ChartLegend series={series} />
      <div style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" barCategoryGap="30%" margin={{ top: 4, right: 16, left: 0, bottom: 0 }}>
            <CartesianGrid horizontal={false} stroke={palette.grid} />
            <XAxis type="number" tick={tick} tickLine={false} axisLine={{ stroke: palette.axis }} />
            <YAxis type="category" dataKey={categoryKey} tick={tick} tickLine={false} axisLine={false} width={124} />
            <Tooltip
              cursor={{ fill: palette.grid, opacity: 0.45 }}
              content={({ active, label, payload }) => <ChartTooltip active={active} label={label} payload={payload} unit={unit} />}
            />
            {series.map((item, index) => (
              <Bar
                key={item.key}
                dataKey={item.key}
                name={item.name}
                stackId="total"
                isAnimationActive={false}
                fill={item.color}
                stroke={palette.surface}
                strokeWidth={2}
                radius={endsEveryRow(data, series, index) ? [0, 4, 4, 0] : 0}
              >
                <LabelList
                  dataKey={item.key}
                  position="center"
                  formatter={(value) => (Number(value) > 0 ? Number(value).toFixed(1) : "")}
                  style={{ fill: "#ffffff", fontSize: 11, fontWeight: 600 }}
                />
              </Bar>
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
