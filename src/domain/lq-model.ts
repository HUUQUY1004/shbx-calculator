// Linear-quadratic model primitives shared by every module.

export function calcBED(n: number, d: number, alphaBeta: number): number {
  return n * d * (1 + d / alphaBeta);
}

export function calcEQD2(bed: number, alphaBeta: number): number {
  return bed / (1 + 2 / alphaBeta);
}

export function elapsedAfterKickoff(T: number, Tk: number): number {
  return Math.max(0, T - Tk);
}

export function repopulationLoss(K: number, T: number, Tk: number): number {
  return K * elapsedAfterKickoff(T, Tk);
}
