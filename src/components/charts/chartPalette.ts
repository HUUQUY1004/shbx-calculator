import { useTheme } from "@/hooks/useTheme";

export interface ChartPalette {
  series: [string, string, string];
  surface: string;
  grid: string;
  axis: string;
  muted: string;
  ink: string;
}

// Categorical slots validated for CVD separation in both modes (dataviz reference palette).
const LIGHT: ChartPalette = {
  series: ["#2a78d6", "#eb6834", "#1baf7a"],
  surface: "#ffffff",
  grid: "#e2e8f0",
  axis: "#cbd5e1",
  muted: "#64748b",
  ink: "#0f172a",
};

const DARK: ChartPalette = {
  series: ["#3987e5", "#d95926", "#199e70"],
  surface: "#111827",
  grid: "#1f2937",
  axis: "#334155",
  muted: "#94a3b8",
  ink: "#f1f5f9",
};

export function useChartPalette(): ChartPalette {
  return useTheme() === "dark" ? DARK : LIGHT;
}
