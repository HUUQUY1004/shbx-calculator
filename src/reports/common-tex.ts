import { calcBED, calcEQD2, Phase } from "@/domain/lq-model";
import { fmtN, texNum, texVal } from "@/lib/format";

// Line break between steps of an aligned derivation.
export const SEP = String.raw` \\[5pt] `;

export function texGy(alphaBeta: number): string {
  return String.raw`\mathrm{Gy}_{${texVal(alphaBeta)}}`;
}

export function phaseText(phases: Phase[]): string {
  return phases.map((phase) => `${phase.n} × ${fmtN(phase.d)} Gy`).join(" + ");
}

export function texBed(phases: Phase[], alphaBeta: number, symbol: string): string {
  const total = phases.reduce((sum, phase) => sum + calcBED(phase.n, phase.d, alphaBeta), 0);
  const general =
    phases.length > 1
      ? String.raw`\sum_i \vn_i\,\vd_i\left(1 + \dfrac{\vd_i}{\vab}\right)`
      : String.raw`\vn\,\vd\left(1 + \dfrac{\vd}{\vab}\right)`;
  const term = (p: Phase) =>
    String.raw`${texVal(p.n)} \times ${texVal(p.d)} \times \left(1 + \dfrac{${texVal(p.d)}}{${texVal(alphaBeta)}}\right)`;
  const substituted = phases.map(term).join(String.raw` \\[2pt] &\quad + `);
  const simplified =
    phases.length > 1
      ? phases.map((p) => texNum(calcBED(p.n, p.d, alphaBeta))).join(" + ")
      : String.raw`${texVal(phases[0].n * phases[0].d)} \times ${texVal(1 + phases[0].d / alphaBeta)}`;
  return String.raw`\begin{aligned} ${symbol} &= ${general}${SEP}&= ${substituted}${SEP}&= ${simplified}${SEP}&= ${texNum(total)}\ ${texGy(alphaBeta)} \end{aligned}`;
}

export function texEqd2(bed: number, alphaBeta: number): string {
  return String.raw`\begin{aligned} \mathrm{EQD2} &= \dfrac{\mathrm{BED}}{1 + \dfrac{2}{\vab}}${SEP}&= \dfrac{${texNum(bed)}}{1 + \dfrac{2}{${texVal(alphaBeta)}}}${SEP}&= \dfrac{${texNum(bed)}}{${texVal(1 + 2 / alphaBeta)}}${SEP}&= ${texNum(calcEQD2(bed, alphaBeta))}\ \mathrm{Gy} \end{aligned}`;
}

export function texLoss(K: number, T: number, Tk: number, alphaBeta: number): string {
  if (T <= Tk) return String.raw`\begin{aligned} \Delta &= 0 \qquad (\vT = ${texVal(T)} \le \vTd = ${texVal(Tk)}) \end{aligned}`;
  return String.raw`\begin{aligned} \Delta &= \vK\,(\vT - \vTd)${SEP}&= ${texVal(K)} \times (${texVal(T)} - ${texVal(Tk)})${SEP}&= ${texVal(K)} \times ${texVal(T - Tk)}${SEP}&= ${texNum(K * (T - Tk))}\ ${texGy(alphaBeta)} \end{aligned}`;
}

export function texMinus(symbol: string, gross: number, loss: number, alphaBeta: number): string {
  return String.raw`\begin{aligned} ${symbol} &= \mathrm{BED}_0 - \Delta${SEP}&= ${texNum(gross)} - ${texNum(loss)}${SEP}&= ${texNum(gross - loss)}\ ${texGy(alphaBeta)} \end{aligned}`;
}
