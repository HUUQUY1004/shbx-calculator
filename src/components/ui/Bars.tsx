import { fmt } from "@/lib/format";

export interface BarItem {
  label: string;
  value: number;
  fill: "f-t" | "f-n" | "f-g" | "f-m";
}

export function Bars({ items }: { items: BarItem[] }) {
  const max = Math.max(...items.map((item) => item.value)) * 1.05;
  return (
    <div className="bars" aria-hidden="true">
      {items.map((item) => (
        <div key={item.label} className="bar-row">
          <span>{item.label}</span>
          <span className="bar-track">
            <span className={item.fill} style={{ width: `${Math.max(0, Math.min(100, (item.value / max) * 100))}%` }} />
          </span>
          <span className="bar-val">{fmt(item.value)}</span>
        </div>
      ))}
    </div>
  );
}
