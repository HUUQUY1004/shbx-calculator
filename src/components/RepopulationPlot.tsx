import { effectiveBedOn } from "@/domain/module2-repopulation";
import { fmt, fmtN } from "@/lib/format";

const W = 520;
const H = 200;
const LEFT = 46;
const RIGHT = 14;
const TOP = 16;
const BOTTOM = 34;
const INNER_W = W - LEFT - RIGHT;
const INNER_H = H - TOP - BOTTOM;
const GRID = "#EBEEE8";
const AXIS_TEXT = "#6E778A";

interface PlotProps {
  grossBed: number;
  K: number;
  Tk: number;
  T: number;
}

// Tumour BED versus treatment length; the pink wedge is the dose lost to repopulation.
export function RepopulationPlot({ grossBed, K, Tk, T }: PlotProps) {
  const xMax = Math.max(56, Math.ceil((Math.max(T, Tk) + 7) / 7) * 7);
  const bedAt = (day: number) => effectiveBedOn(day, grossBed, K, Tk);
  const yMax = Math.ceil(grossBed / 20) * 20;
  const yMin = Math.max(0, Math.floor(bedAt(xMax) / 20) * 20);
  const x = (day: number) => LEFT + (day / xMax) * INNER_W;
  const y = (bed: number) => TOP + (1 - (bed - yMin) / (yMax - yMin || 1)) * INNER_H;

  const xTicks = Array.from({ length: Math.floor(xMax / 7) + 1 }, (_, i) => i * 7);
  const yTicks = Array.from({ length: Math.floor((yMax - yMin) / 20) + 1 }, (_, i) => yMin + i * 20);
  const curve = [0, Math.min(Tk, xMax), xMax].map((day) => `${x(day)},${y(bedAt(day))}`).join(" ");
  const labelOnLeft = x(T) > W - 140;

  return (
    <div className="plot">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="BED mô bướu theo thời gian xạ">
        {xTicks.map((day) => (
          <g key={`x${day}`}>
            <line x1={x(day)} x2={x(day)} y1={TOP} y2={TOP + INNER_H} stroke={GRID} />
            <text x={x(day)} y={H - 18} fontSize="11" textAnchor="middle" fill={AXIS_TEXT}>
              {day}
            </text>
          </g>
        ))}
        {yTicks.map((bed) => (
          <g key={`y${bed}`}>
            <line x1={LEFT} x2={LEFT + INNER_W} y1={y(bed)} y2={y(bed)} stroke={GRID} />
            <text x={LEFT - 6} y={y(bed) + 4} fontSize="11" textAnchor="end" fill={AXIS_TEXT}>
              {bed}
            </text>
          </g>
        ))}
        {T > Tk && <polygon points={`${x(Tk)},${y(grossBed)} ${x(T)},${y(grossBed)} ${x(T)},${y(bedAt(T))}`} fill="#F8E2EB" />}
        <line x1={x(Tk)} x2={x(Tk)} y1={TOP} y2={TOP + INNER_H} stroke="#B8326A" strokeDasharray="4 3" />
        <text x={x(Tk) + 5} y={TOP + 11} fontSize="11" fill="#B8326A">
          tái sinh nhanh từ ngày {fmtN(Tk)}
        </text>
        <polyline points={curve} fill="none" stroke="#2747C7" strokeWidth="2.4" />
        <circle cx={x(T)} cy={y(bedAt(T))} r="5.5" fill="#2747C7" stroke="#fff" strokeWidth="2" />
        <text
          x={labelOnLeft ? x(T) - 8 : x(T) + 8}
          y={y(bedAt(T)) - 11}
          fontSize="12"
          fontWeight="700"
          textAnchor={labelOnLeft ? "end" : "start"}
          fill="#172238"
        >
          ngày {fmtN(T)}: {fmt(bedAt(T))} Gy
        </text>
        <line x1={LEFT} x2={LEFT + INNER_W} y1={TOP + INNER_H} y2={TOP + INNER_H} stroke="#172238" />
        <text x={LEFT + INNER_W} y={H - 2} fontSize="11" textAnchor="end" fill="#4B5669">
          thời gian xạ (ngày)
        </text>
      </svg>
      <p className="cap">BED mô bướu nếu cùng phác đồ nhưng kéo dài số ngày khác nhau. Vùng hồng là phần liều đã mất.</p>
    </div>
  );
}
