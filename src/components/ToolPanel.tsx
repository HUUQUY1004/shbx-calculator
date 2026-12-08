import type { ReactNode } from "react";
import type { Snapshot } from "@/lib/report";
import { HistorySection } from "./HistorySection";

interface ToolPanelProps {
  moduleId: number;
  hidden: boolean;
  formula: ReactNode;
  presets: ReactNode;
  form: ReactNode;
  results: ReactNode;
  snapshot: Snapshot | null;
}

// Shared frame of a tool: formula, examples, form beside live results, then saved history.
export function ToolPanel({ moduleId, hidden, formula, presets, form, results, snapshot }: ToolPanelProps) {
  return (
    <div className="panel" role="tabpanel" id={`mod-${moduleId}`} aria-labelledby={`tab-${moduleId}`} hidden={hidden}>
      {formula}
      {presets}
      <div className="work">
        <form noValidate onSubmit={(event) => event.preventDefault()}>
          {form}
        </form>
        <div className="results" aria-live="polite">
          {results}
        </div>
      </div>
      <HistorySection moduleId={moduleId} snapshot={snapshot} />
    </div>
  );
}

export function ErrorBox({ message }: { message: string }) {
  return <p className="error">{message}</p>;
}
