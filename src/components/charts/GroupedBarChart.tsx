"use client";

import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ChartLegend, ChartTooltip, SeriesSpec } from "./ChartParts";
import { useChartPalette } from "./chartPalette";

interface GroupedBarChartProps {
  data: Array<Record<string, string | number>>;
  categoryKey: string;
  series: SeriesSpec[];
  unit: string;
  height?: number;
}

export function GroupedBarChart({ data, categoryKey, series, unit, height = 260 }: GroupedBarChartProps) {
  const palette = useChartPalette();
  const tick = { fill: palette.muted, fontSize: 12 };

  return (
    <div>
      <ChartLegend series={series} />
      <div style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} barGap={2} barCategoryGap="28%" margin={{ top: 22, right: 4, left: -8, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke={palette.grid} />
            <XAxis dataKey={categoryKey} tick={tick} tickLine={false} axisLine={{ stroke: palette.axis }} />
            <YAxis tick={tick} tickLine={false} axisLine={false} width={44} />
            <Tooltip
              cursor={{ fill: palette.grid, opacity: 0.45 }}
              content={({ active, label, payload }) => <ChartTooltip active={active} label={label} payload={payload} unit={unit} />}
            />
            {series.map((item) => (
              <Bar key={item.key} dataKey={item.key} name={item.name} fill={item.color} radius={[4, 4, 0, 0]} maxBarSize={44} isAnimationActive={false}>
                <LabelList
                  dataKey={item.key}
                  position="top"
                  className="max-sm:hidden"
                  formatter={(value) => Number(value).toFixed(1)}
                  style={{ fill: palette.ink, fontSize: 11, fontWeight: 600 }}
                />
              </Bar>
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
