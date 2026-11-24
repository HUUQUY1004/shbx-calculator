import { calcBED, calcEQD2 } from "./lq-model";
import { CalcResult, failure, firstError, success, validInteger, validPositive } from "./validation";

export interface Module1Input {
  n: number;
  d: number;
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
  tumor: TissueDose;
  normal: TissueDose;
}

function tissueDose(n: number, d: number, alphaBeta: number): TissueDose {
  const bed = calcBED(n, d, alphaBeta);
  return { alphaBeta, bed, eqd2: calcEQD2(bed, alphaBeta) };
}

export function calculateModule1(input: Module1Input): CalcResult<Module1Output> {
  const { n, d, abTumor, abNormal } = input;
  const error = firstError(
    validInteger(n, "Số phân liều"),
    validPositive(d, "Liều mỗi phân liều"),
    validPositive(abTumor, "α/β mô bướu"),
    validPositive(abNormal, "α/β mô lành"),
  );
  if (error) return failure(error);

  return success({
    totalDose: n * d,
    tumor: tissueDose(n, d, abTumor),
    normal: tissueDose(n, d, abNormal),
  });
}
