import type { ReportRow } from "@/lib/report";
import { RichText } from "./RichText";

export function rowClass(row: ReportRow): string {
  return [row.big ? "big" : "", row.tone ?? ""].filter(Boolean).join(" ");
}

export function ReportList({ rows, className }: { rows: ReportRow[]; className?: string }) {
  return (
    <dl className={className}>
      {rows.map((row) => (
        <div key={row.label} className={rowClass(row)}>
          <dt>
            <RichText text={row.label} />
          </dt>
          <dd>
            <RichText text={row.value} />
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function Readout({ rows }: { rows: ReportRow[] }) {
  return <ReportList rows={rows} className="readout" />;
}
