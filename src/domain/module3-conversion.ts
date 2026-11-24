import { calcBED, repopulationLoss } from "./lq-model";
import { CalcResult, failure, firstError, success, validInteger, validPositive } from "./validation";

export type ConversionMode = "find_d2" | "find_n2";

// Late-responding tissue α/β used for the toxicity cross-check, as in the original tool.
export const LATE_TISSUE_ALPHA_BETA = 3;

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
  mode: ConversionMode;
  n2: number;
  d2: number;
  repopulation: RepopulationParams | null;
}

export interface RoundingAdvice {
  nearestFractions: number;
  roundedBed: number;
  bedDifference: number;
}

export interface Module3Output {
  targetBed: number;
  n2: number;
  d2: number;
  totalDose2: number;
  lateBedOriginal: number;
  lateBedNew: number;
  rounding: RoundingAdvice | null;
}

const NON_POSITIVE_TARGET_ERROR = "BED mục tiêu không dương sau hiệu chỉnh. Kiểm tra K, T₁, T₂ và T trì hoãn.";
const NO_REAL_ROOT_ERROR = "Không tìm được nghiệm thực hợp lệ cho d₂ với bộ thông số hiện tại.";
const INVALID_RESULT_ERROR = "Kết quả quy đổi không hợp lệ. Hãy kiểm tra lại dữ liệu đầu vào.";

function validateInput(input: Module3Input): string {
  const { n1, d1, alphaBeta, mode, n2, d2, repopulation } = input;
  const repopError = repopulation
    ? firstError(
        validPositive(repopulation.T1, "Thời gian phác đồ gốc"),
        validPositive(repopulation.T2, "Thời gian phác đồ mới"),
        validPositive(repopulation.K, "K", true),
        validPositive(repopulation.Tk, "T trì hoãn", true),
      )
    : "";
  const newPlanError =
    mode === "find_d2" ? validInteger(n2, "Số phân liều mới") : validPositive(d2, "Liều mỗi phân liều mới");

  return firstError(
    validInteger(n1, "Số phân liều phác đồ gốc"),
    validPositive(d1, "Liều mỗi phân liều phác đồ gốc"),
    validPositive(alphaBeta, "α/β"),
    repopError,
    newPlanError,
  );
}

// Solves n2·d·(1 + d/αβ) = targetGross for d, i.e. (n2/αβ)·d² + n2·d − targetGross = 0.
export function solveDosePerFraction(n2: number, targetGross: number, alphaBeta: number): number | null {
  const a = n2 / alphaBeta;
  const b = n2;
  const c = -targetGross;
  const discriminant = b * b - 4 * a * c;
  if (discriminant < 0 || a === 0) return null;
  return (-b + Math.sqrt(discriminant)) / (2 * a);
}

export function solveFractionCount(d2: number, targetGross: number, alphaBeta: number): number {
  return targetGross / (d2 * (1 + d2 / alphaBeta));
}

function roundingAdvice(n2: number, d2: number, alphaBeta: number, loss2: number, targetBed: number): RoundingAdvice {
  const nearestFractions = Math.round(n2);
  const roundedBed = calcBED(nearestFractions, d2, alphaBeta) - loss2;
  return { nearestFractions, roundedBed, bedDifference: roundedBed - targetBed };
}

export function calculateModule3(input: Module3Input): CalcResult<Module3Output> {
  const error = validateInput(input);
  if (error) return failure(error);

  const { n1, d1, alphaBeta, mode, repopulation } = input;
  const loss1 = repopulation ? repopulationLoss(repopulation.K, repopulation.T1, repopulation.Tk) : 0;
  const loss2 = repopulation ? repopulationLoss(repopulation.K, repopulation.T2, repopulation.Tk) : 0;
  const targetBed = calcBED(n1, d1, alphaBeta) - loss1;
  const targetGross = targetBed + loss2;
  if (targetBed <= 0 || targetGross <= 0) return failure(NON_POSITIVE_TARGET_ERROR);

  let n2 = input.n2;
  let d2 = input.d2;
  if (mode === "find_d2") {
    const solved = solveDosePerFraction(n2, targetGross, alphaBeta);
    if (solved === null) return failure(NO_REAL_ROOT_ERROR);
    d2 = solved;
  } else {
    n2 = solveFractionCount(d2, targetGross, alphaBeta);
  }
  if (!Number.isFinite(n2) || !Number.isFinite(d2) || n2 <= 0 || d2 <= 0) return failure(INVALID_RESULT_ERROR);

  return success({
    targetBed,
    n2,
    d2,
    totalDose2: n2 * d2,
    lateBedOriginal: calcBED(n1, d1, LATE_TISSUE_ALPHA_BETA),
    lateBedNew: calcBED(n2, d2, LATE_TISSUE_ALPHA_BETA),
    rounding: mode === "find_n2" ? roundingAdvice(n2, d2, alphaBeta, loss2, targetBed) : null,
  });
}
