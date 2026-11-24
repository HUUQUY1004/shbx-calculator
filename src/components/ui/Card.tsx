import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

interface CardProps {
  title?: ReactNode;
  description?: ReactNode;
  icon?: LucideIcon;
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}

export function Card({ title, description, icon: Icon, action, className = "", children }: CardProps) {
  return (
    <section
      className={`rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-200/50 dark:border-white/10 dark:bg-slate-900/60 dark:shadow-none ${className}`}
    >
      {title && (
        <header className="mb-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {Icon && (
              <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-200">
                <Icon className="size-4" aria-hidden />
              </span>
            )}
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{title}</h3>
              {description && <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{description}</p>}
            </div>
          </div>
          {action}
        </header>
      )}
      {children}
    </section>
  );
}
