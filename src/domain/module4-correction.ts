import { CalcResult, failure, firstError, success, validInteger, validPositive } from "./validation";

export interface Module4Input {
  np: number;
  dp: number;
  // null means "derive the total from fractions × dose".
  DpOverride: number | null;
  ne: number;
  de: number;
  DeOverride: number | null;
  alphaBeta: number;
}

export interface Module4Output {
  Dp: number;
  De: number;
  Dc: number;
  dc: number;
  ncExact: number;
  plannedBed: number;
  erroneousBed: number;
  correctionBed: number;
}

const TOTAL_TOLERANCE_GY = 0.01;

const NO_REMAINING_DOSE_ERROR =
  "Tổng liều đã chiếu sai phải nhỏ hơn tổng liều theo kế hoạch (Dₑ < Dₚ). Không còn phần liều dương để hiệu chỉnh; cần đánh giá chuyên môn ngay.";
const INVALID_DC_ERROR =
  "Liều mỗi phân liều hiệu chỉnh tính được không dương hoặc không hợp lệ. Không thể đề xuất từ bộ dữ liệu này.";

function mismatchError(input: Module4Input, Dp: number, De: number): string {
  const { np, dp, ne, de, DpOverride, DeOverride } = input;
  if (DpOverride !== null && Math.abs(Dp - np * dp) > TOTAL_TOLERANCE_GY) {
    return `Tổng liều kế hoạch nhập vào (${Dp} Gy) không khớp nₚ × dₚ = ${(np * dp).toFixed(2)} Gy. Hãy kiểm tra hoặc đồng bộ các thông số.`;
  }
  if (DeOverride !== null && Math.abs(De - ne * de) > TOTAL_TOLERANCE_GY) {
    return `Tổng liều đã chiếu sai nhập vào (${De} Gy) không khớp nₑ × dₑ = ${(ne * de).toFixed(2)} Gy. Mô hình hiện tại giả định tất cả phân liều sai có cùng dₑ.`;
  }
  return "";
}

function totalBED(totalDose: number, dosePerFraction: number, alphaBeta: number): number {
  return totalDose * (1 + dosePerFraction / alphaBeta);
}

// BED balance Dp(1+dp/αβ) = De(1+de/αβ) + Dc(1+dc/αβ) with Dc = Dp − De; α/β cancels out.
export function correctedDosePerFraction(Dp: number, dp: number, De: number, de: number): number {
  return (Dp * dp - De * de) / (Dp - De);
}

export function calculateModule4(input: Module4Input): CalcResult<Module4Output> {
  const { np, dp, ne, de, alphaBeta, DpOverride, DeOverride } = input;
  const Dp = DpOverride ?? np * dp;
  const De = DeOverride ?? ne * de;
  const error = firstError(
    validInteger(np, "Số phân liều theo kế hoạch"),
    validPositive(dp, "Liều mỗi phân liều theo kế hoạch"),
    validInteger(ne, "Số phân liều đã chiếu sai"),
    validPositive(de, "Liều mỗi phân liều sai"),
    validPositive(alphaBeta, "α/β"),
    validPositive(Dp, "Tổng liều theo kế hoạch"),
    validPositive(De, "Tổng liều đã chiếu sai"),
    mismatchError(input, Dp, De),
  );
  if (error) return failure(error);

  const Dc = Dp - De;
  if (Dc <= 0) return failure(NO_REMAINING_DOSE_ERROR);
  const dc = correctedDosePerFraction(Dp, dp, De, de);
  if (!Number.isFinite(dc) || dc <= 0) return failure(INVALID_DC_ERROR);

  return success({
    Dp,
    De,
    Dc,
    dc,
    ncExact: Dc / dc,
    plannedBed: totalBED(Dp, dp, alphaBeta),
    erroneousBed: totalBED(De, de, alphaBeta),
    correctionBed: totalBED(Dc, dc, alphaBeta),
  });
}
