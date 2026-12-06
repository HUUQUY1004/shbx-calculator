import type { Module3Input, Module3Output } from "@/domain/module3-conversion";
import { fmt, fmtN, gyUnit, signed, texNum, texSigned, texVal } from "@/lib/format";
import type { CalcStep, ReportRow, Snapshot } from "@/lib/report";
import { SEP, texGy } from "./common-tex";

// Late-tissue change smaller than this is treated as "unchanged".
export const LATE_CHANGE_TOLERANCE = 0.05;

export function module3Plan(input: Module3Input, { n2, d2 }: Module3Output): string {
  const count = input.mode === "find_d2" ? String(n2) : fmt(n2, 1);
  return `${count} phân liều × ${fmt(d2, 2)} Gy`;
}

export function module3Readout(input: Module3Input, out: Module3Output): ReportRow[] {
  const findDose = input.mode === "find_d2";
  return [
    {
      label: findDose ? "Liều mỗi phân liều mới" : "Số phân liều mới",
      value: findDose ? `${fmt(out.d2, 3)} Gy` : fmt(out.n2, 2),
      big: true,
      tone: "t",
    },
    { label: "Tổng liều mới", value: `${fmt(out.totalDose2, 2)} Gy` },
    { label: "BED mô bướu cần giữ", value: `${fmt(out.targetBed, 2)} ${gyUnit(input.alphaBeta)}` },
    { label: "BED mô lành: phác đồ 1 và 2", value: `${fmt(out.lateBed1, 1)} và ${fmt(out.lateBed2, 1)} ${gyUnit(input.abNormal)}` },
    {
      label: "Thay đổi với mô lành",
      value: `${signed(out.lateChange)} ${gyUnit(input.abNormal)}`,
      big: true,
      tone: out.lateChange > LATE_CHANGE_TOLERANCE ? "m" : "n",
    },
  ];
}

function targetSteps(input: Module3Input, out: Module3Output): CalcStep[] {
  const { n1, d1, alphaBeta, repopulation } = input;
  const ab = texVal(alphaBeta);
  const plan1 = String.raw`${texVal(n1)} \times ${texVal(d1)} \times \left(1 + \dfrac{${texVal(d1)}}{${ab}}\right)`;
  if (!repopulation) {
    return [
      {
        title: "BED mục tiêu của phác đồ 1",
        tex: String.raw`\begin{aligned} \mathrm{BED}^{*} &= \vn_1\vd_1\left(1 + \dfrac{\vd_1}{\vab}\right)${SEP}&= ${plan1}${SEP}&= ${texVal(n1 * d1)} \times ${texVal(1 + d1 / alphaBeta)}${SEP}&= ${texNum(out.targetBed)}\ ${texGy(alphaBeta)} \end{aligned}`,
      },
      {
        title: "BED cần đạt của phác đồ 2",
        tex: String.raw`\begin{aligned} \mathrm{BED}^{*}_2 &= \mathrm{BED}^{*} = ${texNum(out.requiredBed2)}\ ${texGy(alphaBeta)} \end{aligned}`,
      },
    ];
  }
  const { K, T1, T2, Tk } = repopulation;
  return [
    {
      title: "BED mục tiêu của phác đồ 1",
      tex: String.raw`\begin{aligned} \mathrm{BED}^{*} &= \vn_1\vd_1\left(1 + \dfrac{\vd_1}{\vab}\right) - \vK(\vT_1 - \vTd)${SEP}&= ${plan1} - ${texVal(K)} \times (${texVal(T1)} - ${texVal(Tk)})${SEP}&= ${texNum(out.grossBed1)} - ${texNum(out.loss1)}${SEP}&= ${texNum(out.targetBed)}\ ${texGy(alphaBeta)} \end{aligned}`,
    },
    {
      title: "BED cần đạt của phác đồ 2",
      tex: String.raw`\begin{aligned} \mathrm{BED}^{*}_2 &= \mathrm{BED}^{*} + \vK(\vT_2 - \vTd)${SEP}&= ${texNum(out.targetBed)} + ${texVal(K)} \times (${texVal(T2)} - ${texVal(Tk)})${SEP}&= ${texNum(out.targetBed)} + ${texNum(out.loss2)}${SEP}&= ${texNum(out.requiredBed2)}\ ${texGy(alphaBeta)} \end{aligned}`,
    },
  ];
}

function solveStep(input: Module3Input, out: Module3Output): CalcStep {
  const ab = texVal(input.alphaBeta);
  const need = texNum(out.requiredBed2);
  if (input.mode === "find_d2") {
    const inside = 1 + (4 * out.requiredBed2) / (out.n2 * input.alphaBeta);
    return {
      title: "Liều mỗi phân liều của phác đồ 2",
      tex: String.raw`\begin{aligned} \vd_2 &= \dfrac{\vab}{2}\left(\sqrt{1 + \dfrac{4\,\mathrm{BED}^{*}_2}{\vn_2\,(\vab)}} - 1\right)${SEP}&= \dfrac{${ab}}{2}\left(\sqrt{1 + \dfrac{4 \times ${need}}{${texVal(out.n2)} \times ${ab}}} - 1\right)${SEP}&= ${texVal(input.alphaBeta / 2)} \times \left(\sqrt{${texNum(inside, 4)}} - 1\right)${SEP}&= ${texVal(input.alphaBeta / 2)} \times (${texNum(Math.sqrt(inside), 4)} - 1)${SEP}&= ${texNum(out.d2, 3)}\ \mathrm{Gy} \end{aligned}`,
    };
  }
  const d2 = texVal(out.d2);
  return {
    title: "Số phân liều của phác đồ 2",
    tex: String.raw`\begin{aligned} \vn_2 &= \dfrac{\mathrm{BED}^{*}_2}{\vd_2\left(1 + \dfrac{\vd_2}{\vab}\right)}${SEP}&= \dfrac{${need}}{${d2} \times \left(1 + \dfrac{${d2}}{${ab}}\right)}${SEP}&= \dfrac{${need}}{${texNum(out.d2 * (1 + out.d2 / input.alphaBeta), 4)}}${SEP}&= ${texNum(out.n2)} \end{aligned}`,
  };
}

function lateSteps(input: Module3Input, out: Module3Output): CalcStep[] {
  const findDose = input.mode === "find_d2";
  const n2 = findDose ? texVal(out.n2) : texNum(out.n2);
  const d2 = findDose ? texNum(out.d2, 3) : texVal(out.d2);
  const abL = texVal(input.abNormal);
  return [
    {
      title: "Tổng liều của phác đồ 2",
      tex: String.raw`\begin{aligned} D_2 &= \vn_2\,\vd_2 = ${n2} \times ${d2} = ${texNum(out.totalDose2)}\ \mathrm{Gy} \end{aligned}`,
    },
    {
      title: `BED mô lành, phác đồ 1 (α/β = ${fmtN(input.abNormal)} Gy)`,
      tex: String.raw`\begin{aligned} \mathrm{BED}^{(1)} &= \vn_1\vd_1\left(1 + \dfrac{\vd_1}{\vab}\right)${SEP}&= ${texVal(input.n1)} \times ${texVal(input.d1)} \times \left(1 + \dfrac{${texVal(input.d1)}}{${abL}}\right)${SEP}&= ${texNum(out.lateBed1)}\ ${texGy(input.abNormal)} \end{aligned}`,
    },
    {
      title: `BED mô lành, phác đồ 2 (α/β = ${fmtN(input.abNormal)} Gy)`,
      tex: String.raw`\begin{aligned} \mathrm{BED}^{(2)} &= \vn_2\vd_2\left(1 + \dfrac{\vd_2}{\vab}\right)${SEP}&= ${n2} \times ${d2} \times \left(1 + \dfrac{${d2}}{${abL}}\right)${SEP}&= ${texNum(out.lateBed2)}\ ${texGy(input.abNormal)} \end{aligned}`,
    },
    {
      title: "Thay đổi với mô lành",
      tex: String.raw`\begin{aligned} \Delta\mathrm{BED} &= \mathrm{BED}^{(2)} - \mathrm{BED}^{(1)}${SEP}&= ${texNum(out.lateBed2)} - ${texNum(out.lateBed1)}${SEP}&= ${texSigned(out.lateChange)}\ ${texGy(input.abNormal)} \end{aligned}`,
    },
  ];
}

function savedInputs(input: Module3Input): ReportRow[] {
  const { repopulation } = input;
  const rows: ReportRow[] = [
    { label: "Trường hợp", value: repopulation ? "Có tính đến tái sinh" : "Không tính đến tái sinh" },
    { label: "Phác đồ 1", value: `${input.n1} × ${fmtN(input.d1)} Gy` },
  ];
  if (repopulation) rows.push({ label: "Thời gian xạ T_{1}", value: `${fmtN(repopulation.T1)} ngày` });
  rows.push({
    label: "Phác đồ 2 (đã biết)",
    value: input.mode === "find_d2" ? `${input.n2} phân liều` : `${fmtN(input.d2)} Gy mỗi phân liều`,
  });
  if (repopulation) rows.push({ label: "Thời gian xạ T_{2}", value: `${fmtN(repopulation.T2)} ngày` });
  rows.push(
    { label: "Tỷ số α/β quy đổi", value: `${fmtN(input.alphaBeta)} Gy` },
    { label: "Tỷ số α/β mô lành", value: `${fmtN(input.abNormal)} Gy` },
  );
  if (repopulation) {
    rows.push(
      { label: "Hệ số K", value: `${fmtN(repopulation.K)} Gy BED/ngày` },
      { label: "T_{trì hoãn}", value: `${fmtN(repopulation.Tk)} ngày` },
    );
  }
  return rows;
}

export function module3Snapshot(input: Module3Input, out: Module3Output): Snapshot {
  return {
    inputs: savedInputs(input),
    results: [
      { label: "Phác đồ 2", value: module3Plan(input, out), big: true, tone: "t" },
      { label: "Tổng liều mới", value: `${fmt(out.totalDose2, 2)} Gy` },
      { label: "BED mô bướu cần giữ", value: `${fmt(out.targetBed, 2)} ${gyUnit(input.alphaBeta)}` },
      { label: "BED mô lành: phác đồ 1 và 2", value: `${fmt(out.lateBed1, 1)} và ${fmt(out.lateBed2, 1)} ${gyUnit(input.abNormal)}` },
      {
        label: "Thay đổi với mô lành",
        value: `${signed(out.lateChange)} ${gyUnit(input.abNormal)}`,
        tone: out.lateChange > LATE_CHANGE_TOLERANCE ? "m" : "n",
      },
    ],
    steps: [...targetSteps(input, out), solveStep(input, out), ...lateSteps(input, out)],
  };
}
