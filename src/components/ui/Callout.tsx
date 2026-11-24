import type { ReactNode } from "react";
import { AlertTriangle, Info, XCircle } from "lucide-react";

type Tone = "info" | "warning" | "error";

const TONES: Record<Tone, { icon: typeof Info; className: string }> = {
  info: {
    icon: Info,
    className: "border-brand-200/70 bg-brand-50/70 text-brand-900 dark:border-brand-500/20 dark:bg-brand-500/10 dark:text-brand-100",
  },
  warning: {
    icon: AlertTriangle,
    className: "border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-amber-100",
  },
  error: {
    icon: XCircle,
    className: "border-red-200 bg-red-50 text-red-800 dark:border-red-400/25 dark:bg-red-500/10 dark:text-red-200",
  },
};

export function Callout({ tone = "info", children }: { tone?: Tone; children: ReactNode }) {
  const { icon: Icon, className } = TONES[tone];
  return (
    <div role={tone === "error" ? "alert" : undefined} className={`flex gap-3 rounded-xl border p-3.5 text-[13px] leading-relaxed ${className}`}>
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden />
      <div>{children}</div>
    </div>
  );
}
