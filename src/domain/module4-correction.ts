import { CalcResult, failure, firstError, success, validInteger, validPositive } from "./validation";

export interface Module4Input {
  np: number;
  dp: number;
  ne: number;
  de: number;
  alphaBeta: number;
}

export interface Module4Output {
  Dp: number;
  De: number;
  Dc: number;
  dc: number;
  ncExact: number;
  nRounded: number;
  dRounded: number;
  plannedBed: number;
  actualBed: number;
  deviationPct: number;
}

const TOO_MANY_ERRONEOUS_ERROR = "Số phân liều chiếu sai phải ít hơn số phân liều theo kế hoạch.";
const NO_REMAINING_DOSE_ERROR =
  "Tổng liều sai đã bằng hoặc vượt tổng liều theo kế hoạch, không còn liều để chia. Cần hội chẩn ngay.";
const INVALID_DC_ERROR =
  "Không tìm được liều hợp lệ cho phần còn lại vì tác dụng đã chiếu vượt kế hoạch. Cần hội chẩn ngay.";

function totalBED(totalDose: number, dosePerFraction: number, alphaBeta: number): number {
  return totalDose * (1 + dosePerFraction / alphaBeta);
}

// BED balance Dp(1+dp/αβ) = De(1+de/αβ) + Dc(1+dc/αβ) with Dc = Dp − De; α/β cancels out.
export function correctedDosePerFraction(Dp: number, dp: number, De: number, de: number): number {
  return (Dp * dp - De * de) / (Dp - De);
}

export function calculateModule4(input: Module4Input): CalcResult<Module4Output> {
  const { np, dp, ne, de, alphaBeta } = input;
  const error = firstError(
    validInteger(np, "số phân liều theo kế hoạch"),
    validPositive(dp, "liều mỗi phân liều theo kế hoạch"),
    validInteger(ne, "số phân liều đã chiếu sai"),
    validPositive(de, "liều mỗi phân liều sai"),
    validPositive(alphaBeta, "tỷ số α/β"),
  );
  if (error) return failure(error);

  const Dp = np * dp;
  const De = ne * de;
  const Dc = Dp - De;
  if (ne >= np) return failure(TOO_MANY_ERRONEOUS_ERROR);
  if (Dc <= 0) return failure(NO_REMAINING_DOSE_ERROR);
  const dc = correctedDosePerFraction(Dp, dp, De, de);
  if (!(dc > 0)) return failure(INVALID_DC_ERROR);

  const ncExact = Dc / dc;
  const nRounded = Math.max(1, Math.round(ncExact));
  const dRounded = Dc / nRounded;
  const plannedBed = totalBED(Dp, dp, alphaBeta);
  const actualBed = totalBED(De, de, alphaBeta) + totalBED(Dc, dRounded, alphaBeta);

  return success({
    Dp,
    De,
    Dc,
    dc,
    ncExact,
    nRounded,
    dRounded,
    plannedBed,
    actualBed,
    deviationPct: ((actualBed - plannedBed) / plannedBed) * 100,
  });
}
