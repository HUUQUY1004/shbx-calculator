import type { Phase } from "./lq-model";
import type { Module1Output } from "./module1-bed";
import type { Module2Output } from "./module2-repopulation";
import type { ConversionMode, Module3Output } from "./module3-conversion";
import type { Module4Output } from "./module4-correction";

// Textbook answer a preset should reproduce, shown under the results.
export interface Expectation<Output> {
  source: string;
  text: string;
  matches: (output: Output) => boolean;
}

export interface Preset<Values, Output> {
  label: string;
  values: Values;
  expected: Expectation<Output> | null;
}

export function near(actual: number, expected: number, tolerance = 0.051): boolean {
  return Math.abs(actual - expected) < tolerance;
}

export const MODULE1_PRESETS: Preset<{ phases: Phase[]; abTumor: number; abNormal: number }, Module1Output>[] = [
  {
    label: "30 phân liều × 2 Gy",
    values: { phases: [{ n: 30, d: 2 }], abTumor: 10, abNormal: 3 },
    expected: {
      source: "ví dụ của cô Thu (Chương 6, slide 27)",
      text: "BED mô bướu 72 Gy, mô lành 100 Gy",
      matches: (out) => near(out.tumor.bed, 72) && near(out.normal.bed, 100),
    },
  },
];

export interface Module2PresetValues {
  phases: Phase[];
  T: number;
  abTumor: number;
  K: number;
  Tk: number;
  abNormal: number;
  KNormal: number;
  TkNormal: number;
}

const HALL_DEFAULTS = { abTumor: 10, K: 0.462, Tk: 21, abNormal: 3, KNormal: 0, TkNormal: 0 };

function hallExpectation(text: string, bed: number): Expectation<Module2Output> {
  return { source: "sách Hall, Bảng 23.4", text, matches: (out) => near(out.tumor.effectiveBed, bed) };
}

export const MODULE2_PRESETS: Preset<Module2PresetValues, Module2Output>[] = [
  {
    label: "30 × 2 Gy, 39 ngày",
    values: { ...HALL_DEFAULTS, phases: [{ n: 30, d: 2 }], T: 39 },
    expected: hallExpectation("63,7 Gy", 63.7),
  },
  {
    label: "70 × 1,15 Gy, 46 ngày",
    values: { ...HALL_DEFAULTS, phases: [{ n: 70, d: 1.15 }], T: 46 },
    expected: hallExpectation("78,2 Gy", 78.2),
  },
];

export interface Module3PresetValues {
  repopulation: boolean;
  mode: ConversionMode;
  n1: number;
  d1: number;
  alphaBeta: number;
  abNormal: number;
  n2: number;
  T1?: number;
  T2?: number;
  K?: number;
  Tk?: number;
}

export const MODULE3_PRESETS: Preset<Module3PresetValues, Module3Output>[] = [
  {
    label: "Ung thư vú: 25 × 2 Gy đổi sang 13 phân liều",
    values: { repopulation: false, mode: "find_d2", n1: 25, d1: 2, alphaBeta: 4, abNormal: 3, n2: 13 },
    expected: {
      source: "câu 4, slide 21 Chương 7",
      text: "khoảng 3,2 Gy mỗi phân liều",
      matches: (out) => near(out.d2, 3.2, 0.01),
    },
  },
  {
    label: "35 × 2 Gy đổi sang 6 buổi/tuần",
    values: {
      repopulation: true,
      mode: "find_d2",
      n1: 35,
      d1: 2,
      alphaBeta: 10,
      abNormal: 3,
      n2: 35,
      T1: 46,
      T2: 39,
      K: 0.46,
      Tk: 21,
    },
    expected: null,
  },
];

export const MODULE4_PRESETS: Preset<{ np: number; dp: number; ne: number; de: number; alphaBeta: number }, Module4Output>[] = [
  {
    label: "Kế hoạch 30 × 1,8 Gy, lỡ chiếu 5 × 2 Gy",
    values: { np: 30, dp: 1.8, ne: 5, de: 2, alphaBeta: 10 },
    expected: {
      source: "slide 19 Chương 7",
      text: "25 phân liều × 1,76 Gy",
      matches: (out) => out.nRounded === 25 && near(out.dRounded, 1.76, 0.006),
    },
  },
];
