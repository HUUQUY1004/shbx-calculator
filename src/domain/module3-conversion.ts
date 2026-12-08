import { calcBED, repopulationLoss } from "./lq-model";
import { CalcResult, failure, firstError, success, validInteger, validPositive } from "./validation";

export type ConversionMode = "find_d2" | "find_n2";

export interface RepopulationParams {
  T1: number;
  T2: number;
  K: number;
  Tk: number;
}

export interface Module3Input {
  n1: number;
  d1: number;
  alphaBeta: number;
  abNormal: number;
  mode: ConversionMode;
  n2: number;
  d2: number;
  repopulation: RepopulationParams | null;
}

export interface RoundingOption {
  fractions: number;
  bedDifference: number;
}

export interface Module3Output {
  grossBed1: number;
  loss1: number;
  loss2: number;
  targetBed: number;
  requiredBed2: number;
  n2: number;
  d2: number;
  totalDose2: number;
  lateBed1: number;
  lateBed2: number;
  lateChange: number;
  rounding: { lower: RoundingOption; upper: RoundingOption } | null;
}

const NON_POSITIVE_TARGET_ERROR = "BED mục tiêu ra số âm sau khi trừ phần tái sinh. Kiểm tra lại K, T₁ và T trì hoãn.";
const INVALID_RESULT_ERROR = "Kết quả quy đổi không hợp lệ. Hãy kiểm tra lại dữ liệu đầu vào.";

function validateInput(input: Module3Input): string {
  const { n1, d1, alphaBeta, abNormal, mode, n2, d2, repopulation } = input;
  const repopError = repopulation
    ? firstError(
        validPositive(repopulation.T1, "thời gian xạ T₁", true),
        validPositive(repopulation.T2, "thời gian xạ T₂", true),
        validPositive(repopulation.K, "hệ số tái sinh nhanh K", true),
        validPositive(repopulation.Tk, "T trì hoãn", true),
      )
    : "";
  const newPlanError = mode === "find_d2" ? validInteger(n2, "số phân liều mới") : validPositive(d2, "liều mỗi phân liều mới");

  return firstError(
    validInteger(n1, "số phân liều của phác đồ 1"),
    validPositive(d1, "liều mỗi phân liều của phác đồ 1"),
    validPositive(alphaBeta, "α/β quy đổi"),
    validPositive(abNormal, "α/β mô lành"),
    repopError,
    newPlanError,
  );
}

// Positive root of n2·d·(1 + d/αβ) = BED, written as d = αβ/2 · (√(1 + 4·BED/(n2·αβ)) − 1).
export function solveDosePerFraction(n2: number, requiredBed: number, alphaBeta: number): number {
  return (alphaBeta / 2) * (Math.sqrt(1 + (4 * requiredBed) / (n2 * alphaBeta)) - 1);
}

export function solveFractionCount(d2: number, requiredBed: number, alphaBeta: number): number {
  return requiredBed / (d2 * (1 + d2 / alphaBeta));
}

function roundingOptions(n2: number, d2: number, input: Module3Input, loss2: number, targetBed: number) {
  if (input.mode !== "find_n2" || Math.abs(n2 - Math.round(n2)) <= 1e-3) return null;
  const option = (fractions: number): RoundingOption => ({
    fractions,
    bedDifference: calcBED(fractions, d2, input.alphaBeta) - loss2 - targetBed,
  });
  return { lower: option(Math.max(1, Math.floor(n2))), upper: option(Math.ceil(n2)) };
}

export function calculateModule3(input: Module3Input): CalcResult<Module3Output> {
  const error = validateInput(input);
  if (error) return failure(error);

  const { n1, d1, alphaBeta, abNormal, mode, repopulation } = input;
  const loss1 = repopulation ? repopulationLoss(repopulation.K, repopulation.T1, repopulation.Tk) : 0;
  const loss2 = repopulation ? repopulationLoss(repopulation.K, repopulation.T2, repopulation.Tk) : 0;
  const grossBed1 = calcBED(n1, d1, alphaBeta);
  const targetBed = grossBed1 - loss1;
  const requiredBed2 = targetBed + loss2;
  if (targetBed <= 0) return failure(NON_POSITIVE_TARGET_ERROR);

  const n2 = mode === "find_d2" ? input.n2 : solveFractionCount(input.d2, requiredBed2, alphaBeta);
  const d2 = mode === "find_d2" ? solveDosePerFraction(input.n2, requiredBed2, alphaBeta) : input.d2;
  if (!Number.isFinite(n2) || !Number.isFinite(d2) || n2 <= 0 || d2 <= 0) return failure(INVALID_RESULT_ERROR);

  const lateBed1 = calcBED(n1, d1, abNormal);
  const lateBed2 = calcBED(n2, d2, abNormal);
  return success({
    grossBed1,
    loss1,
    loss2,
    targetBed,
    requiredBed2,
    n2,
    d2,
    totalDose2: n2 * d2,
    lateBed1,
    lateBed2,
    lateChange: lateBed2 - lateBed1,
    rounding: roundingOptions(n2, d2, input, loss2, targetBed),
  });
}
