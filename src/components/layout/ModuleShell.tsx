import type { ReactNode } from "react";
import { Callout } from "@/components/ui/Callout";

interface ModuleShellProps {
  formula?: ReactNode;
  inputs: ReactNode;
  error?: string;
  results: ReactNode;
}

// Inputs on the left, live results pinned on the right from xl screens up.
export function ModuleShell({ formula, inputs, error, results }: ModuleShellProps) {
  return (
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
      <div className="space-y-4">
        {formula}
        {inputs}
      </div>
      <div className="space-y-4 xl:sticky xl:top-6" aria-live="polite">
        {error ? <Callout tone="error">{error}</Callout> : results}
      </div>
    </div>
  );
}
