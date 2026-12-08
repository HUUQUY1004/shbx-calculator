import { bedOfPhases, calcEQD2, countOfPhases, doseOfPhases, Phase } from "./lq-model";
import { CalcResult, failure, firstError, success, validatePhases, validPositive } from "./validation";

export interface Module1Input {
  phases: Phase[];
  abTumor: number;
  abNormal: number;
}

export interface TissueDose {
  alphaBeta: number;
  bed: number;
  eqd2: number;
}

export interface Module1Output {
  totalDose: number;
  fractionCount: number;
  tumor: TissueDose;
  normal: TissueDose;
}

function tissueDose(phases: Phase[], alphaBeta: number): TissueDose {
  const bed = bedOfPhases(phases, alphaBeta);
  return { alphaBeta, bed, eqd2: calcEQD2(bed, alphaBeta) };
}

export function calculateModule1(input: Module1Input): CalcResult<Module1Output> {
  const { phases, abTumor, abNormal } = input;
  const error = firstError(
    validatePhases(phases),
    validPositive(abTumor, "α/β mô bướu"),
    validPositive(abNormal, "α/β mô lành"),
  );
  if (error) return failure(error);

  return success({
    totalDose: doseOfPhases(phases),
    fractionCount: countOfPhases(phases),
    tumor: tissueDose(phases, abTumor),
    normal: tissueDose(phases, abNormal),
  });
}
