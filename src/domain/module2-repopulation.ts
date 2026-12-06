import { bedOfPhases, elapsedAfterKickoff, Phase } from "./lq-model";
import { CalcResult, failure, firstError, success, validatePhases, validPositive } from "./validation";

export interface TissueRepopulation {
  alphaBeta: number;
  K: number;
  Tk: number;
}

export interface Module2Input {
  phases: Phase[];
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

const NEGATIVE_BED_ERROR = "Kết quả ra số âm, không có ý nghĩa. Kiểm tra lại K, thời gian xạ và T trì hoãn.";

function repopulationBED(phases: Phase[], T: number, tissue: TissueRepopulation): RepopulationBED {
  const grossBed = bedOfPhases(phases, tissue.alphaBeta);
  const elapsedDays = elapsedAfterKickoff(T, tissue.Tk);
  const loss = tissue.K * elapsedDays;
  return { grossBed, elapsedDays, loss, effectiveBed: grossBed - loss };
}

function validateInput({ phases, T, tumor, normal }: Module2Input): string {
  return firstError(
    validatePhases(phases),
    validPositive(T, "thời gian xạ T", true),
    validPositive(tumor.alphaBeta, "α/β mô bướu"),
    validPositive(tumor.K, "hệ số tái sinh nhanh K", true),
    validPositive(tumor.Tk, "T trì hoãn của mô bướu", true),
    validPositive(normal.alphaBeta, "α/β mô lành"),
    validPositive(normal.K, "hệ số hiệu chỉnh mô lành", true),
    validPositive(normal.Tk, "T trì hoãn của mô lành", true),
  );
}

export function calculateModule2(input: Module2Input): CalcResult<Module2Output> {
  const error = validateInput(input);
  if (error) return failure(error);

  const tumor = repopulationBED(input.phases, input.T, input.tumor);
  const normal = repopulationBED(input.phases, input.T, input.normal);
  if (tumor.effectiveBed < 0 || normal.effectiveBed < 0) return failure(NEGATIVE_BED_ERROR);

  return success({ tumor, normal });
}

// Tumour BED left after `day` days with the same schedule, floored at 0, for the time plot.
export function effectiveBedOn(day: number, grossBed: number, K: number, Tk: number): number {
  return Math.max(0, grossBed - K * elapsedAfterKickoff(day, Tk));
}
