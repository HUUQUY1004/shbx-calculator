import type { ReactNode } from "react";
import { Tex } from "./Tex";

export interface LegendItem {
  symbol: string;
  text: ReactNode;
}

interface FormulaBlockProps {
  tex: string;
  legend: LegendItem[];
  long?: boolean;
}

export function FormulaBlock({ tex, legend, long }: FormulaBlockProps) {
  return (
    <div className="formula">
      <Tex display tex={tex} className={long ? "f-eq long" : "f-eq"} />
      <dl className="legend">
        {legend.map((item) => (
          <div key={item.symbol}>
            <dt>
              <Tex tex={item.symbol} />
            </dt>
            <dd>{item.text}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
