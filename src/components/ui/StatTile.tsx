import type { ReactNode } from "react";

interface StatTileProps {
  label: ReactNode;
  value: string;
  unit?: ReactNode;
  sub?: ReactNode;
  // Series color swatch tying the tile to its chart mark.
  swatch?: string;
  highlight?: boolean;
  className?: string;
}

export function StatTile({ label, value, unit, sub, swatch, highlight = false, className = "" }: StatTileProps) {
  const shell = highlight
    ? "border-transparent bg-gradient-to-br from-brand-600 to-brand-900 text-white shadow-lg shadow-brand-600/20"
    : "border-slate-200/80 bg-white dark:border-white/10 dark:bg-slate-900/60";
  const labelColor = highlight ? "text-brand-100" : "text-slate-500 dark:text-slate-400";
  const subColor = highlight ? "text-brand-100/90" : "text-slate-500 dark:text-slate-400";

  return (
    <div className={`animate-fade-up flex flex-col rounded-2xl border p-4 ${shell} ${className}`}>
      <div className={`flex items-center gap-2 text-xs font-medium leading-snug ${labelColor}`}>
        {swatch && (
          <span
            className={`size-2.5 shrink-0 rounded-full ${highlight ? "ring-2 ring-white/70" : ""}`}
            style={{ backgroundColor: swatch }}
            aria-hidden
          />
        )}
        {label}
      </div>
      <div className="mt-3 flex items-baseline gap-1.5">
        <span className="text-[28px] font-semibold leading-none tracking-tight tabular-nums">{value}</span>
        {unit && <span className={`text-sm font-medium ${labelColor}`}>{unit}</span>}
      </div>
      {sub && <div className={`mt-auto pt-2 text-xs leading-relaxed ${subColor}`}>{sub}</div>}
    </div>
  );
}
