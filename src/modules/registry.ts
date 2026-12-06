import type { ComponentType } from "react";
import { Module1Panel } from "./Module1Panel";
import { Module2Panel } from "./Module2Panel";
import { Module3Panel } from "./Module3Panel";
import { Module4Panel } from "./Module4Panel";

export interface ToolEntry {
  symbol: string;
  title: string;
  description: string;
  Panel: ComponentType<{ hidden: boolean }>;
}

export const TOOLS: ToolEntry[] = [
  { symbol: String.raw`\mathrm{BED}`, title: "Tính BED", description: "Tác dụng lên khối u và mô lành", Panel: Module1Panel },
  {
    symbol: String.raw`-K\,\Delta T`,
    title: "BED có tính tái sinh nhanh",
    description: "Trừ liều mất theo thời gian",
    Panel: Module2Panel,
  },
  {
    symbol: String.raw`\mathrm{BED}_1 = \mathrm{BED}_2`,
    title: "Đổi phác đồ",
    description: "Giữ nguyên tác dụng lên khối u",
    Panel: Module3Panel,
  },
  { symbol: "d_c", title: "Sửa phân liều sai", description: "Khi đã lỡ chiếu sai liều", Panel: Module4Panel },
];
