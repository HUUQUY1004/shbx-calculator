import type { ReactNode } from "react";

interface NumberFieldProps {
  id: string;
  label: ReactNode;
  value: string;
  onChange: (value: string) => void;
  unit?: ReactNode;
  step?: number;
  min?: number;
  hint?: ReactNode;
  placeholder?: string;
}

export function NumberField({ id, label, value, onChange, unit, step, min, hint, placeholder }: NumberFieldProps) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-[13px] font-medium text-slate-700 dark:text-slate-300">
        {label}
      </label>
      <div className="flex h-11 items-center rounded-xl border border-slate-200 bg-white transition focus-within:border-brand-500 focus-within:ring-4 focus-within:ring-brand-500/15 hover:border-slate-300 dark:border-white/10 dark:bg-slate-950/40 dark:hover:border-white/20">
        <input
          id={id}
          type="number"
          inputMode="decimal"
          value={value}
          step={step}
          min={min}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value)}
          className="h-full w-full min-w-0 rounded-xl bg-transparent px-3.5 text-[15px] font-medium tabular-nums text-slate-900 outline-none placeholder:text-xs placeholder:font-normal placeholder:text-slate-400 dark:text-slate-100"
        />
        {unit && <span className="shrink-0 pr-3.5 text-xs font-medium text-slate-400">{unit}</span>}
      </div>
      {hint && <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">{hint}</p>}
    </div>
  );
}
