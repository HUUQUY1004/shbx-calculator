"use client";

import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ChartLegend, ChartTooltip, SeriesSpec } from "./ChartParts";
import { useChartPalette } from "./chartPalette";

export interface TimelineMarker {
  day: number;
  label: string;
  emphasis?: boolean;
}

interface TimelineChartProps {
  data: Array<Record<string, number>>;
  series: SeriesSpec[];
  markers: TimelineMarker[];
  unit: string;
  height?: number;
}

export function TimelineChart({ data, series, markers, unit, height = 260 }: TimelineChartProps) {
  const palette = useChartPalette();
  const tick = { fill: palette.muted, fontSize: 12 };

  return (
    <div>
      <ChartLegend series={series} />
      <div style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 22, right: 12, left: -8, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke={palette.grid} />
            <XAxis
              dataKey="day"
              type="number"
              domain={["dataMin", "dataMax"]}
              tick={tick}
              tickLine={false}
              axisLine={{ stroke: palette.axis }}
              unit=" ng"
            />
            <YAxis tick={tick} tickLine={false} axisLine={false} width={44} />
            <Tooltip
              cursor={{ stroke: palette.axis, strokeWidth: 1 }}
              content={({ active, label, payload }) => (
                <ChartTooltip active={active} label={label} payload={payload} unit={unit} formatLabel={(day) => `Ngày ${day}`} />
              )}
            />
            {markers.map((marker) => (
              <ReferenceLine
                key={marker.label}
                x={marker.day}
                stroke={marker.emphasis ? palette.ink : palette.muted}
                strokeDasharray={marker.emphasis ? undefined : "4 4"}
                label={{ value: marker.label, position: "top", fill: palette.muted, fontSize: 11 }}
              />
            ))}
            {series.map((item) => (
              <Line
                key={item.key}
                dataKey={item.key}
                name={item.name}
                stroke={item.color}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 5, stroke: palette.surface, strokeWidth: 2 }}
                isAnimationActive={false}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
