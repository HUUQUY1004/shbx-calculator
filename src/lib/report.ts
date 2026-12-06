// Serializable shapes shared by the live readout and the saved history.

export type RowTone = "t" | "n" | "m";

export interface ReportRow {
  label: string;
  value: string;
  big?: boolean;
  tone?: RowTone;
}

export interface CalcStep {
  title: string;
  tex: string;
}

export interface Snapshot {
  inputs: ReportRow[];
  results: ReportRow[];
  steps: CalcStep[];
}

export interface HistoryEntry extends Snapshot {
  id: string;
  savedAt: number;
}
