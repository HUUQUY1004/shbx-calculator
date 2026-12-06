import type { Module1Input, Module1Output } from "@/domain/module1-bed";
import { fmt, fmtN, gyUnit, texNum, texVal } from "@/lib/format";
import type { ReportRow, Snapshot } from "@/lib/report";
import { phaseText, texBed, texEqd2 } from "./common-tex";

export function module1Results({ totalDose, tumor, normal }: Module1Output): ReportRow[] {
  return [
    { label: "BED mô bướu", value: `${fmt(tumor.bed, 2)} ${gyUnit(tumor.alphaBeta)}`, big: true, tone: "t" },
    { label: "BED mô lành", value: `${fmt(normal.bed, 2)} ${gyUnit(normal.alphaBeta)}`, big: true, tone: "n" },
    { label: "EQD2 mô bướu", value: `${fmt(tumor.eqd2, 2)} Gy` },
    { label: "EQD2 mô lành", value: `${fmt(normal.eqd2, 2)} Gy` },
    { label: "Tổng liều", value: `${fmt(totalDose, 2)} Gy` },
  ];
}

export function module1Snapshot(input: Module1Input, output: Module1Output): Snapshot {
  const { phases, abTumor, abNormal } = input;
  const doseTerms = phases.map((p) => String.raw`${texVal(p.n)} \times ${texVal(p.d)}`).join(" + ");
  return {
    inputs: [
      { label: "Phác đồ", value: phaseText(phases) },
      { label: "Tỷ số α/β mô bướu", value: `${fmtN(abTumor)} Gy` },
      { label: "Tỷ số α/β mô lành", value: `${fmtN(abNormal)} Gy` },
    ],
    results: module1Results(output),
    steps: [
      { title: `BED mô bướu (α/β = ${fmtN(abTumor)} Gy)`, tex: texBed(phases, abTumor, String.raw`\mathrm{BED}`) },
      { title: "EQD2 mô bướu", tex: texEqd2(output.tumor.bed, abTumor) },
      { title: `BED mô lành (α/β = ${fmtN(abNormal)} Gy)`, tex: texBed(phases, abNormal, String.raw`\mathrm{BED}`) },
      { title: "EQD2 mô lành", tex: texEqd2(output.normal.bed, abNormal) },
      {
        title: "Tổng liều",
        tex: String.raw`\begin{aligned} D &= \sum_i \vn_i\,\vd_i = ${doseTerms} = ${texNum(output.totalDose)}\ \mathrm{Gy} \end{aligned}`,
      },
    ],
  };
}
