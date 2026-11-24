import type { ReactNode } from "react";

export interface SeriesSpec {
  key: string;
  name: string;
  color: string;
}

export function ChartLegend({ series }: { series: SeriesSpec[] }) {
  return (
    <ul className="mb-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-300">
      {series.map((item) => (
        <li key={item.key} className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm" style={{ backgroundColor: item.color }} aria-hidden />
          {item.name}
        </li>
      ))}
    </ul>
  );
}

interface TooltipRow {
  name?: ReactNode;
  value?: unknown;
  color?: string;
  dataKey?: unknown;
}

interface ChartTooltipProps {
  active?: boolean;
  label?: ReactNode;
  payload?: readonly TooltipRow[];
  unit: string;
  formatLabel?: (label: ReactNode) => ReactNode;
}

export function ChartTooltip({ active, label, payload, unit, formatLabel }: ChartTooltipProps) {
  // Stacked rows leave unused series undefined; they should not appear as rows.
  const rows = (payload ?? []).filter((row) => row.value !== undefined && row.value !== null);
  if (!active || rows.length === 0) return null;
  return (
    <div className="rounded-xl border border-slate-200 bg-white/95 px-3 py-2 text-xs shadow-lg backdrop-blur dark:border-white/10 dark:bg-slate-900/95">
      <div className="mb-1.5 font-semibold text-slate-900 dark:text-slate-100">{formatLabel ? formatLabel(label) : label}</div>
      {rows.map((row) => (
        <div key={String(row.dataKey)} className="flex items-center justify-between gap-4 py-0.5">
          <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
            <span className="size-2 rounded-full" style={{ backgroundColor: row.color }} aria-hidden />
            {row.name}
          </span>
          <span className="font-semibold tabular-nums text-slate-900 dark:text-slate-100">
            {Number(row.value).toFixed(2)} {unit}
          </span>
        </div>
      ))}
    </div>
  );
}
