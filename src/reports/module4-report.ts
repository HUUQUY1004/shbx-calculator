import type { Module4Input, Module4Output } from "@/domain/module4-correction";
import { fmt, fmtN, gyUnit, signed, texNum, texSigned, texVal } from "@/lib/format";
import type { ReportRow, Snapshot } from "@/lib/report";
import { SEP, texGy } from "./common-tex";

export function module4Readout(input: Module4Input, out: Module4Output): ReportRow[] {
  return [
    { label: "Phác đồ cho phần còn lại", value: `${out.nRounded} × ${fmt(out.dRounded, 2)} Gy`, big: true, tone: "t" },
    { label: "Liều còn lại cần xạ D_{c}", value: `${fmt(out.Dc, 1)} Gy` },
    { label: "Kết quả chính xác theo công thức", value: `${fmt(out.ncExact, 2)} phân liều × ${fmt(out.dc, 3)} Gy` },
    {
      label: "Lệch BED so với kế hoạch",
      value: `${signed(out.actualBed - out.plannedBed)} ${gyUnit(input.alphaBeta)} (${signed(out.deviationPct)}%)`,
    },
  ];
}

function steps(input: Module4Input, out: Module4Output) {
  const { np, dp, ne, de, alphaBeta } = input;
  const { Dp, De, Dc, dc, ncExact, nRounded, dRounded, plannedBed, actualBed, deviationPct } = out;
  const ab = texVal(alphaBeta);
  return [
    {
      title: "Tổng liều theo kế hoạch, tổng liều sai, liều còn lại",
      tex: String.raw`\begin{aligned} \vDp &= \vn_p \vdp = ${texVal(np)} \times ${texVal(dp)} = ${texNum(Dp)}\ \mathrm{Gy}${SEP}\vDe &= \vn_e \vde = ${texVal(ne)} \times ${texVal(de)} = ${texNum(De)}\ \mathrm{Gy}${SEP}D_c &= \vDp - \vDe = ${texNum(Dp)} - ${texNum(De)} = ${texNum(Dc)}\ \mathrm{Gy} \end{aligned}`,
    },
    {
      title: "Liều mỗi phân liều của phần còn lại",
      tex: String.raw`\begin{aligned} \vdc &= \dfrac{\vDp\,\vdp - \vDe\,\vde}{\vDp - \vDe}${SEP}&= \dfrac{${texNum(Dp)} \times ${texVal(dp)} - ${texNum(De)} \times ${texVal(de)}}{${texNum(Dp)} - ${texNum(De)}}${SEP}&= \dfrac{${texNum(Dp * dp)} - ${texNum(De * de)}}{${texNum(Dc)}} = \dfrac{${texNum(Dp * dp - De * de)}}{${texNum(Dc)}}${SEP}&= ${texNum(dc, 3)}\ \mathrm{Gy} \end{aligned}`,
    },
    {
      title: "Số phân liều của phần còn lại, làm tròn",
      tex: String.raw`\begin{aligned} \vnc &= \dfrac{D_c}{\vdc} = \dfrac{${texNum(Dc)}}{${texNum(dc, 3)}} = ${texNum(ncExact)} \;\Rightarrow\; n = ${nRounded}${SEP}d &= \dfrac{D_c}{n} = \dfrac{${texNum(Dc)}}{${nRounded}} = ${texNum(dRounded)}\ \mathrm{Gy} \end{aligned}`,
    },
    {
      title: `BED theo kế hoạch (α/β = ${fmtN(alphaBeta)} Gy)`,
      tex: String.raw`\begin{aligned} \mathrm{BED}_{\text{kế hoạch}} &= \vDp\left(1 + \dfrac{\vdp}{\vab}\right)${SEP}&= ${texNum(Dp)} \times \left(1 + \dfrac{${texVal(dp)}}{${ab}}\right)${SEP}&= ${texNum(Dp)} \times ${texVal(1 + dp / alphaBeta)} = ${texNum(plannedBed, 3)}\ ${texGy(alphaBeta)} \end{aligned}`,
    },
    {
      title: "BED thực tế sau khi sửa",
      tex: String.raw`\begin{aligned} \mathrm{BED}_{\text{thực tế}} &= \vDe\left(1 + \dfrac{\vde}{\vab}\right) + D_c\left(1 + \dfrac{d}{\vab}\right)${SEP}&= ${texNum(De)} \times \left(1 + \dfrac{${texVal(de)}}{${ab}}\right) \\[2pt] &\quad + ${texNum(Dc)} \times \left(1 + \dfrac{${texNum(dRounded)}}{${ab}}\right)${SEP}&= ${texNum(De * (1 + de / alphaBeta), 3)} + ${texNum(Dc * (1 + dRounded / alphaBeta), 3)} = ${texNum(actualBed, 3)}\ ${texGy(alphaBeta)} \end{aligned}`,
    },
    {
      title: "Độ lệch BED so với kế hoạch",
      tex: String.raw`\begin{aligned} \text{Độ lệch} &= \dfrac{\mathrm{BED}_{\text{thực tế}} - \mathrm{BED}_{\text{kế hoạch}}}{\mathrm{BED}_{\text{kế hoạch}}} \times 100\%${SEP}&= \dfrac{${texNum(actualBed, 3)} - ${texNum(plannedBed, 3)}}{${texNum(plannedBed, 3)}} \times 100\%${SEP}&= ${texSigned(deviationPct)}\% \end{aligned}`,
    },
  ];
}

export function module4Snapshot(input: Module4Input, out: Module4Output): Snapshot {
  return {
    inputs: [
      { label: "Theo kế hoạch", value: `${input.np} × ${fmtN(input.dp)} Gy` },
      { label: "Tổng liều kế hoạch D_{p}", value: `${fmtN(out.Dp)} Gy` },
      { label: "Đã chiếu sai", value: `${input.ne} × ${fmtN(input.de)} Gy` },
      { label: "Tổng liều sai D_{e}", value: `${fmtN(out.De)} Gy` },
      { label: "Tỷ số α/β", value: `${fmtN(input.alphaBeta)} Gy` },
    ],
    results: [
      { label: "Phác đồ cho phần còn lại", value: `${out.nRounded} × ${fmt(out.dRounded, 2)} Gy`, big: true, tone: "t" },
      { label: "Liều còn lại D_{c}", value: `${fmt(out.Dc, 1)} Gy` },
      { label: "Kết quả chính xác theo công thức", value: `${fmt(out.ncExact, 2)} × ${fmt(out.dc, 3)} Gy` },
      { label: "Lệch BED so với kế hoạch", value: `${signed(out.deviationPct)}%`, tone: Math.abs(out.deviationPct) > 1 ? "m" : "n" },
    ],
    steps: steps(input, out),
  };
}
