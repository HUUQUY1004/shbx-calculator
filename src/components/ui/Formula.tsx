import type { ReactNode } from "react";

interface FormulaProps {
  children: ReactNode;
  // Shows the "Công thức" caption when the formula stands alone instead of inside a card.
  standalone?: boolean;
  note?: ReactNode;
}

export function Formula({ children, standalone = false, note }: FormulaProps) {
  return (
    <div
      className={`rounded-xl border border-slate-200/80 bg-slate-50 px-4 py-3 dark:border-white/10 dark:bg-white/5 ${
        standalone ? "rounded-2xl px-5 py-4" : ""
      }`}
    >
      {standalone && (
        <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">Công thức</p>
      )}
      <div className="space-y-1 overflow-x-auto font-formula text-[15px] leading-relaxed text-slate-800 dark:text-slate-200">
        {children}
      </div>
      {note && <p className="mt-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">{note}</p>}
    </div>
  );
}
