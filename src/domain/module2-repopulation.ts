import { calcBED, elapsedAfterKickoff } from "./lq-model";
import { CalcResult, failure, firstError, success, validInteger, validPositive } from "./validation";

export interface TissueRepopulation {
  alphaBeta: number;
  K: number;
  Tk: number;
}

export interface Module2Input {
  n: number;
  d: number;
  T: number;
  tumor: TissueRepopulation;
  normal: TissueRepopulation;
}

export interface RepopulationBED {
  grossBed: number;
  elapsedDays: number;
  loss: number;
  effectiveBed: number;
}

export interface Module2Output {
  tumor: RepopulationBED;
  normal: RepopulationBED;
}

const NEGATIVE_BED_ERROR =
  "BED hiệu dụng đang âm. Hãy kiểm tra K, thời gian điều trị và thời điểm bắt đầu hiệu chỉnh; không nên diễn giải kết quả âm như một liều sinh học có ý nghĩa lâm sàng.";

function repopulationBED(n: number, d: number, T: number, tissue: TissueRepopulation): RepopulationBED {
  const grossBed = calcBED(n, d, tissue.alphaBeta);
  const elapsedDays = elapsedAfterKickoff(T, tissue.Tk);
  const loss = tissue.K * elapsedDays;
  return { grossBed, elapsedDays, loss, effectiveBed: grossBed - loss };
}

function validateInput({ n, d, T, tumor, normal }: Module2Input): string {
  return firstError(
    validInteger(n, "Số phân liều"),
    validPositive(d, "Liều mỗi phân liều"),
    validPositive(T, "Thời gian điều trị"),
    validPositive(tumor.alphaBeta, "α/β mô bướu"),
    validPositive(tumor.K, "K mô bướu", true),
    validPositive(tumor.Tk, "Thời điểm T trì hoãn mô bướu", true),
    validPositive(normal.alphaBeta, "α/β mô lành"),
    validPositive(normal.K, "K mô lành", true),
    validPositive(normal.Tk, "Thời điểm T trì hoãn mô lành", true),
  );
}

export function calculateModule2(input: Module2Input): CalcResult<Module2Output> {
  const error = validateInput(input);
  if (error) return failure(error);

  const tumor = repopulationBED(input.n, input.d, input.T, input.tumor);
  const normal = repopulationBED(input.n, input.d, input.T, input.normal);
  if (tumor.effectiveBed < 0 || normal.effectiveBed < 0) return failure(NEGATIVE_BED_ERROR);

  return success({ tumor, normal });
}

export type TimelinePoint = {
  day: number;
  tumor: number;
  normal: number;
};

// Effective BED (floored at 0) if the same dose were delivered over `day` days, for the time chart.
export function bedTimeline(input: Module2Input, maxDay: number): TimelinePoint[] {
  const points: TimelinePoint[] = [];
  const stepDays = Math.max(1, Math.ceil(maxDay / 60));
  for (let day = 0; day <= maxDay; day += stepDays) {
    points.push({
      day,
      tumor: Math.max(0, repopulationBED(input.n, input.d, day, input.tumor).effectiveBed),
      normal: Math.max(0, repopulationBED(input.n, input.d, day, input.normal).effectiveBed),
    });
  }
  return points;
}
