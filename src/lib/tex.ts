import katex from "katex";

// Symbols are coloured by meaning: dose quantities, tissue parameters and time.
const COLORS = { dose: "#2747C7", tissue: "#0F7A6A", time: "#B8326A" };

const colored = (color: string, symbol: string) => `\\textcolor{${color}}{${symbol}}`;

const MACROS: Record<string, string> = {
  "\\vn": colored(COLORS.dose, "n"),
  "\\vd": colored(COLORS.dose, "d"),
  "\\vab": colored(COLORS.tissue, "\\alpha/\\beta"),
  "\\vK": colored(COLORS.time, "K"),
  "\\vT": colored(COLORS.time, "T"),
  "\\vTd": colored(COLORS.time, "T_{\\text{trì hoãn}}"),
  "\\vDp": colored(COLORS.tissue, "D_{p}"),
  "\\vdp": colored(COLORS.tissue, "d_{p}"),
  "\\vDe": colored(COLORS.time, "D_{e}"),
  "\\vde": colored(COLORS.time, "d_{e}"),
  "\\vdc": colored(COLORS.dose, "d_{c}"),
  "\\vnc": colored(COLORS.dose, "n_{c}"),
};

export function renderTex(tex: string, displayMode = false): string {
  return katex.renderToString(tex, {
    displayMode,
    throwOnError: false,
    strict: "ignore",
    macros: { ...MACROS },
  });
}
