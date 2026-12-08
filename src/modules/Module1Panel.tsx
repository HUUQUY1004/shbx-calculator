"use client";

import { useState } from "react";
import { PhaseEditor, toDrafts, toPhases, type PhaseDraft } from "@/components/PhaseEditor";
import { ErrorBox, ToolPanel } from "@/components/ToolPanel";
import { Bars } from "@/components/ui/Bars";
import { FormulaBlock } from "@/components/ui/FormulaBlock";
import { NumberField } from "@/components/ui/NumberField";
import { AnswerCheck, Presets } from "@/components/ui/Presets";
import { Readout } from "@/components/ui/Readout";
import { calculateModule1, type Module1Input, type Module1Output } from "@/domain/module1-bed";
import { MODULE1_PRESETS, type Expectation } from "@/domain/presets";
import { isPositive } from "@/domain/validation";
import { useFormFields } from "@/hooks/useFormFields";
import { fmt } from "@/lib/format";
import { module1Results, module1Snapshot } from "@/reports/module1-report";

const FORMULA = String.raw`\begin{gathered} \mathrm{BED} = \vn \cdot \vd \left(1 + \dfrac{\vd}{\vab}\right) \\[10pt] \mathrm{EQD2} = \dfrac{\mathrm{BED}}{1 + \frac{2}{\vab}} \end{gathered}`;

const LEGEND = [
  { symbol: String.raw`\vn,\ \vd`, text: "Số phân liều và liều của mỗi phân liều (Gy)" },
  { symbol: String.raw`\vab`, text: "10 Gy cho khối u, 3 Gy cho mô lành đáp ứng muộn" },
];

export function Module1Panel({ hidden }: { hidden: boolean }) {
  const { fields, setField, setMany, numberOf } = useFormFields({ abTumor: "10", abNormal: "3" });
  const [phases, setPhases] = useState<PhaseDraft[]>([{ n: "35", d: "2" }]);
  const [expected, setExpected] = useState<Expectation<Module1Output> | null>(null);

  const input: Module1Input = { phases: toPhases(phases), abTumor: numberOf("abTumor"), abNormal: numberOf("abNormal") };
  const result = calculateModule1(input);

  // A manual edit means the numbers no longer belong to the loaded example.
  const edited = <T,>(apply: (value: T) => void) => (value: T) => {
    setExpected(null);
    apply(value);
  };
  const loadPreset = (index: number) => {
    const { values, expected: answer } = MODULE1_PRESETS[index];
    setPhases(toDrafts(values.phases));
    setMany({ abTumor: String(values.abTumor), abNormal: String(values.abNormal) });
    setExpected(answer);
  };

  const form = (
    <>
      <PhaseEditor idPrefix="m1" legend="Phác đồ" phases={phases} onChange={edited(setPhases)} />
      <fieldset>
        <legend>Tỷ số α/β</legend>
        <div className="two">
          <NumberField id="m1-abT" label="Mô bướu (Gy)" value={fields.abTumor} min={0.1} invalid={!isPositive(input.abTumor)} onChange={edited(setField("abTumor"))} />
          <NumberField id="m1-abN" label="Mô lành (Gy)" value={fields.abNormal} min={0.1} invalid={!isPositive(input.abNormal)} onChange={edited(setField("abNormal"))} />
        </div>
        <p className="hint">Nếu không chắc, giữ nguyên 10 và 3.</p>
      </fieldset>
    </>
  );

  return (
    <ToolPanel
      moduleId={1}
      hidden={hidden}
      formula={<FormulaBlock tex={FORMULA} legend={LEGEND} />}
      presets={<Presets title="Ví dụ:" labels={MODULE1_PRESETS.map((p) => p.label)} onPick={loadPreset} />}
      form={form}
      results={
        <>
          {result.ok ? <Module1Results output={result.value} /> : <ErrorBox message={result.error} />}
          <AnswerCheck expected={expected} output={result.ok ? result.value : null} />
        </>
      }
      snapshot={result.ok ? module1Snapshot(input, result.value) : null}
    />
  );
}

function Module1Results({ output }: { output: Module1Output }) {
  const { totalDose, fractionCount, tumor, normal } = output;
  return (
    <>
      <div className="plain">
        Xạ tổng cộng {fmt(totalDose, 1)} Gy trong {fractionCount} phân liều. Tác dụng lên mô bướu tương đương{" "}
        <b>{fmt(tumor.eqd2, 1)} Gy</b> nếu xạ chuẩn 2 Gy mỗi phân liều; mô lành chịu tương đương <b>{fmt(normal.eqd2, 1)} Gy</b>.
      </div>
      <Readout rows={module1Results(output)} />
      <Bars
        items={[
          { label: "Tổng liều", value: totalDose, fill: "f-g" },
          { label: "BED mô bướu", value: tumor.bed, fill: "f-t" },
          { label: "BED mô lành", value: normal.bed, fill: "f-n" },
        ]}
      />
    </>
  );
}
