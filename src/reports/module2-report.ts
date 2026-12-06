import { calcEQD2 } from "@/domain/lq-model";
import type { Module2Input, Module2Output } from "@/domain/module2-repopulation";
import { fmt, fmtN, gyUnit } from "@/lib/format";
import type { ReportRow, Snapshot } from "@/lib/report";
import { phaseText, texBed, texEqd2, texLoss, texMinus } from "./common-tex";

function lossValue(loss: number, alphaBeta: number): string {
  return `${loss > 0 ? "−" : ""}${fmt(loss, 2)} ${gyUnit(alphaBeta)}`;
}

export function module2Readout(input: Module2Input, { tumor, normal }: Module2Output): ReportRow[] {
  const abT = input.tumor.alphaBeta;
  const abN = input.normal.alphaBeta;
  const rows: ReportRow[] = [
    { label: "BED mô bướu còn lại", value: `${fmt(tumor.effectiveBed, 2)} ${gyUnit(abT)}`, big: true, tone: "t" },
    { label: "Mất vì tái sinh nhanh", value: lossValue(tumor.loss, abT), big: true, tone: "m" },
    { label: "BED khi chưa trừ", value: `${fmt(tumor.grossBed, 2)} ${gyUnit(abT)}` },
    { label: "BED mô lành", value: `${fmt(normal.effectiveBed, 2)} ${gyUnit(abN)}`, big: true, tone: "n" },
  ];
  if (normal.loss > 0) rows.push({ label: "Mất ở mô lành", value: `−${fmt(normal.loss, 2)} ${gyUnit(abN)}` });
  return rows;
}

function savedResults(input: Module2Input, { tumor, normal }: Module2Output): ReportRow[] {
  const abT = input.tumor.alphaBeta;
  const abN = input.normal.alphaBeta;
  const rows: ReportRow[] = [
    { label: "BED mô bướu còn lại", value: `${fmt(tumor.effectiveBed, 2)} ${gyUnit(abT)}`, big: true, tone: "t" },
    { label: "Mất vì tái sinh nhanh", value: lossValue(tumor.loss, abT), tone: "m" },
    { label: "BED khi chưa trừ", value: `${fmt(tumor.grossBed, 2)} ${gyUnit(abT)}` },
    { label: "EQD2 mô bướu còn lại", value: `${fmt(calcEQD2(tumor.effectiveBed, abT), 2)} Gy` },
    { label: "BED mô lành", value: `${fmt(normal.effectiveBed, 2)} ${gyUnit(abN)}`, big: true, tone: "n" },
  ];
  if (normal.loss > 0) rows.push({ label: "Mất ở mô lành", value: `−${fmt(normal.loss, 2)} ${gyUnit(abN)}` });
  return rows;
}

export function module2Snapshot(input: Module2Input, output: Module2Output): Snapshot {
  const { phases, T, tumor, normal } = input;
  return {
    inputs: [
      { label: "Phác đồ", value: phaseText(phases) },
      { label: "Thời gian xạ T", value: `${fmtN(T)} ngày` },
      { label: "Mô bướu: α/β", value: `${fmtN(tumor.alphaBeta)} Gy` },
      { label: "Mô bướu: hệ số K", value: `${fmtN(tumor.K)} Gy BED/ngày` },
      { label: "Mô bướu: T_{trì hoãn}", value: `${fmtN(tumor.Tk)} ngày` },
      { label: "Mô lành: α/β", value: `${fmtN(normal.alphaBeta)} Gy` },
      { label: "Mô lành: K_{mô lành}", value: `${fmtN(normal.K)} Gy BED/ngày` },
      { label: "Mô lành: T_{trì hoãn}", value: `${fmtN(normal.Tk)} ngày` },
    ],
    results: savedResults(input, output),
    steps: [
      { title: `BED mô bướu khi chưa trừ (α/β = ${fmtN(tumor.alphaBeta)} Gy)`, tex: texBed(phases, tumor.alphaBeta, String.raw`\mathrm{BED}_0`) },
      { title: "Phần liều mất do tái sinh nhanh (mô bướu)", tex: texLoss(tumor.K, T, tumor.Tk, tumor.alphaBeta) },
      { title: "BED mô bướu còn lại", tex: texMinus(String.raw`\mathrm{BED}`, output.tumor.grossBed, output.tumor.loss, tumor.alphaBeta) },
      { title: "EQD2 mô bướu còn lại", tex: texEqd2(output.tumor.effectiveBed, tumor.alphaBeta) },
      { title: `BED mô lành khi chưa trừ (α/β = ${fmtN(normal.alphaBeta)} Gy)`, tex: texBed(phases, normal.alphaBeta, String.raw`\mathrm{BED}_0`) },
      { title: "Phần liều mất (mô lành)", tex: texLoss(normal.K, T, normal.Tk, normal.alphaBeta) },
      { title: "BED mô lành còn lại", tex: texMinus(String.raw`\mathrm{BED}`, output.normal.grossBed, output.normal.loss, normal.alphaBeta) },
    ],
  };
}
