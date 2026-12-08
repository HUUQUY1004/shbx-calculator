"use client";

import { useState } from "react";
import { ErrorBox, ToolPanel } from "@/components/ToolPanel";
import { Bars } from "@/components/ui/Bars";
import { FormulaBlock } from "@/components/ui/FormulaBlock";
import { NumberField } from "@/components/ui/NumberField";
import { AnswerCheck, Presets } from "@/components/ui/Presets";
import { Readout } from "@/components/ui/Readout";
import { Segmented } from "@/components/ui/Segmented";
import { calculateModule3, type ConversionMode, type Module3Input, type Module3Output } from "@/domain/module3-conversion";
import { MODULE3_PRESETS, type Expectation } from "@/domain/presets";
import { isFractionCount, isPositive } from "@/domain/validation";
import { useFormFields } from "@/hooks/useFormFields";
import { fmt, signed } from "@/lib/format";
import { LATE_CHANGE_TOLERANCE, module3Plan, module3Readout, module3Snapshot } from "@/reports/module3-report";

const FORMULA = {
  off: String.raw`\begin{aligned} & \vn_1 \cdot \vd_1\left(1 + \dfrac{\vd_1}{\vab}\right) \\[8pt] =\; & \vn_2 \cdot \vd_2\left(1 + \dfrac{\vd_2}{\vab}\right) \end{aligned}`,
  on: String.raw`\begin{aligned} & \vn_1 \cdot \vd_1\left(1 + \dfrac{\vd_1}{\vab}\right) - \vK(\vT_1 - \vTd) \\[8pt] =\; & \vn_2 \cdot \vd_2\left(1 + \dfrac{\vd_2}{\vab}\right) - \vK(\vT_2 - \vTd) \end{aligned}`,
};

const BASE_LEGEND = [
  { symbol: String.raw`\vn_1,\ \vd_1`, text: "Phác đồ 1: số phân liều và liều của mỗi phân liều" },
  { symbol: String.raw`\vn_2,\ \vd_2`, text: "Phác đồ 2: biết một số, trang tìm số còn lại" },
  { symbol: String.raw`\vab`, text: "Tỷ số α/β dùng để quy đổi" },
];
const REPOP_LEGEND = [
  { symbol: String.raw`\vT_1,\ \vT_2`, text: "Thời gian xạ của phác đồ 1 và phác đồ 2 (ngày)" },
  { symbol: String.raw`\vK`, text: "Hệ số tái sinh nhanh (Gy BED/ngày)" },
  { symbol: String.raw`\vTd`, text: "Thời gian bắt đầu tái sinh nhanh (ngày)" },
];

const DEFAULTS = { n1: "35", d1: "2", n2: "40", d2: "1.6", ab: "10", abL: "3", T1: "46", T2: "39", K: "0.46", Td: "21" };

export function Module3Panel({ hidden }: { hidden: boolean }) {
  const { fields, setField, setMany, numberOf } = useFormFields(DEFAULTS);
  const [repop, setRepop] = useState(false);
  const [mode, setMode] = useState<ConversionMode>("find_d2");
  const [expected, setExpected] = useState<Expectation<Module3Output> | null>(null);

  const input: Module3Input = {
    n1: numberOf("n1"),
    d1: numberOf("d1"),
    alphaBeta: numberOf("ab"),
    abNormal: numberOf("abL"),
    mode,
    n2: numberOf("n2"),
    d2: numberOf("d2"),
    repopulation: repop ? { T1: numberOf("T1"), T2: numberOf("T2"), K: numberOf("K"), Tk: numberOf("Td") } : null,
  };
  const result = calculateModule3(input);

  const edited = <T,>(apply: (value: T) => void) => (value: T) => {
    setExpected(null);
    apply(value);
  };
  const field = (key: keyof typeof DEFAULTS) => edited(setField(key));
  const loadPreset = (index: number) => {
    const { values, expected: answer } = MODULE3_PRESETS[index];
    const { repopulation, mode: presetMode, ...numbers } = values;
    setRepop(repopulation);
    setMode(presetMode);
    setMany({
      n1: String(numbers.n1),
      d1: String(numbers.d1),
      ab: String(numbers.alphaBeta),
      abL: String(numbers.abNormal),
      n2: String(numbers.n2),
      ...(numbers.T1 !== undefined && { T1: String(numbers.T1), T2: String(numbers.T2), K: String(numbers.K), Td: String(numbers.Tk) }),
    });
    setExpected(answer);
  };

  const form = (
    <>
      <div className="seg-wrap">
        <Segmented
          label="Chọn trường hợp tính"
          value={repop ? "on" : "off"}
          options={[
            { value: "off", label: "Không tính đến tái sinh" },
            { value: "on", label: "Có tính đến tái sinh" },
          ]}
          onChange={edited((value: string) => setRepop(value === "on"))}
        />
      </div>
      <fieldset>
        <legend>Phác đồ 1</legend>
        <div className="two">
          <NumberField id="m3-n1" integer min={1} value={fields.n1} invalid={!isFractionCount(input.n1)} onChange={field("n1")}
            label={<>Số phân liều {repop ? "gốc " : ""}(<i>n</i><sub>1</sub>)</>} />
          <NumberField id="m3-d1" min={0.01} value={fields.d1} invalid={!isPositive(input.d1)} onChange={field("d1")}
            label={<>Liều mỗi phân liều {repop ? "gốc " : ""}<i>d</i><sub>1</sub> (Gy)</>} />
        </div>
        {repop && (
          <NumberField id="m3-T1" min={0} value={fields.T1} invalid={!isPositive(input.repopulation!.T1, true)} onChange={field("T1")}
            label={<>Thời gian xạ gốc T<sub>1</sub> (ngày)</>} />
        )}
      </fieldset>
      <fieldset>
        <legend>Phác đồ 2</legend>
        <Segmented
          label="Số cần tìm"
          style={{ marginBottom: ".8rem" }}
          value={mode}
          options={[
            { value: "find_d2", label: "Biết số phân liều, tìm liều" },
            { value: "find_n2", label: "Biết liều, tìm số phân liều" },
          ]}
          onChange={edited(setMode)}
        />
        {mode === "find_d2" ? (
          <NumberField id="m3-n2" integer min={1} value={fields.n2} invalid={!isFractionCount(input.n2)} onChange={field("n2")}
            label={<>Số phân liều mới (<i>n</i><sub>2</sub>)</>} />
        ) : (
          <NumberField id="m3-d2" min={0.01} value={fields.d2} invalid={!isPositive(input.d2)} onChange={field("d2")}
            label={<>Liều mỗi phân liều mới d<sub>2</sub> (Gy)</>} />
        )}
        {repop && (
          <NumberField id="m3-T2" min={0} value={fields.T2} invalid={!isPositive(input.repopulation!.T2, true)} onChange={field("T2")}
            label={<>Thời gian xạ mới T<sub>2</sub> (ngày)</>} />
        )}
      </fieldset>
      <fieldset>
        <legend>{repop ? "Tỷ số α/β và hệ số tái sinh nhanh" : "Tỷ số α/β"}</legend>
        <div className="two">
          <NumberField id="m3-ab" min={0.1} value={fields.ab} invalid={!isPositive(input.alphaBeta)} onChange={field("ab")}
            label={repop ? "Tỷ số α/β dùng để quy đổi (Gy)" : "Tỷ số α/β (Gy)"} />
          <NumberField id="m3-abL" min={0.1} value={fields.abL} invalid={!isPositive(input.abNormal)} onChange={field("abL")}
            label="Tỷ số α/β mô lành (Gy), để đối chiếu" />
        </div>
        {repop && (
          <div className="two">
            <NumberField id="m3-K" min={0} value={fields.K} invalid={!isPositive(input.repopulation!.K, true)} onChange={field("K")}
              label="Hệ số tái sinh nhanh K (Gy BED/ngày)" />
            <NumberField id="m3-Td" min={0} value={fields.Td} invalid={!isPositive(input.repopulation!.Tk, true)} onChange={field("Td")}
              label={<>T<sub>trì hoãn</sub> (ngày)</>} />
          </div>
        )}
      </fieldset>
    </>
  );

  return (
    <ToolPanel
      moduleId={3}
      hidden={hidden}
      formula={<FormulaBlock long={repop} tex={repop ? FORMULA.on : FORMULA.off} legend={repop ? [...BASE_LEGEND, ...REPOP_LEGEND] : BASE_LEGEND} />}
      presets={<Presets title="Ví dụ:" labels={MODULE3_PRESETS.map((p) => p.label)} onPick={loadPreset} />}
      form={form}
      results={
        <>
          {result.ok ? <Module3Results input={input} output={result.value} /> : <ErrorBox message={result.error} />}
          <AnswerCheck expected={expected} output={result.ok ? result.value : null} />
        </>
      }
      snapshot={result.ok ? module3Snapshot(input, result.value) : null}
    />
  );
}

function lateTissueWord(change: number) {
  if (change > LATE_CHANGE_TOLERANCE) return <span className="warn">chịu nặng hơn {fmt(change, 1)} Gy</span>;
  if (change < -LATE_CHANGE_TOLERANCE) return <>chịu nhẹ hơn {fmt(-change, 1)} Gy</>;
  return <>chịu gần như không đổi</>;
}

function Module3Results({ input, output }: { input: Module3Input; output: Module3Output }) {
  const { rounding, lateBed1, lateBed2, lateChange } = output;
  return (
    <>
      <div className="plain">
        Để giữ nguyên tác dụng lên mô bướu, phác đồ 2 là <b>{module3Plan(input, output)}</b> (tổng {fmt(output.totalDose2, 1)} Gy).
        Mô lành đáp ứng muộn {lateTissueWord(lateChange)} (tính theo BED).
      </div>
      <Readout rows={module3Readout(input, output)} />
      <Bars
        items={[
          { label: "Mô lành, phác đồ 1", value: lateBed1, fill: "f-n" },
          { label: "Mô lành, phác đồ 2", value: lateBed2, fill: lateChange > LATE_CHANGE_TOLERANCE ? "f-m" : "f-n" },
        ]}
      />
      {rounding && (
        <p className="note">
          Số phân liều phải là số nguyên: chọn {rounding.lower.fractions} phân liều thì BED {signed(rounding.lower.bedDifference)} Gy so
          với mục tiêu; chọn {rounding.upper.fractions} phân liều thì {signed(rounding.upper.bedDifference)} Gy.
        </p>
      )}
    </>
  );
}
