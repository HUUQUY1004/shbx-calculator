// Linear-quadratic model primitives shared by every module.

export interface Phase {
  n: number;
  d: number;
}

export interface TreatmentDay {
  day: number;
  fractions: number;
}

export function calcBED(n: number, d: number, alphaBeta: number): number {
  return n * d * (1 + d / alphaBeta);
}

export function calcEQD2(bed: number, alphaBeta: number): number {
  return bed / (1 + 2 / alphaBeta);
}

export function bedOfPhases(phases: Phase[], alphaBeta: number): number {
  return phases.reduce((sum, phase) => sum + calcBED(phase.n, phase.d, alphaBeta), 0);
}

export function doseOfPhases(phases: Phase[]): number {
  return phases.reduce((sum, phase) => sum + phase.n * phase.d, 0);
}

export function countOfPhases(phases: Phase[]): number {
  return phases.reduce((sum, phase) => sum + phase.n, 0);
}

export function elapsedAfterKickoff(T: number, Tk: number): number {
  return Math.max(0, T - Tk);
}

export function repopulationLoss(K: number, T: number, Tk: number): number {
  return K * elapsedAfterKickoff(T, Tk);
}

// Lays fractions on calendar days starting at day 0, treating the first `perWeek` days of each week as treatment days.
export function scheduleDays(totalFractions: number, perDay: number, perWeek: number): TreatmentDay[] {
  const days: TreatmentDay[] = [];
  let given = 0;
  for (let day = 0; given < totalFractions && day < 400; day++) {
    if (day % 7 >= perWeek) continue;
    const fractions = Math.min(perDay, totalFractions - given);
    days.push({ day, fractions });
    given += fractions;
  }
  return days;
}

export function overallTreatmentTime(totalFractions: number, perDay: number, perWeek: number): number {
  return scheduleDays(totalFractions, perDay, perWeek).at(-1)?.day ?? 0;
}
