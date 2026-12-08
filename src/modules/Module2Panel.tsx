"use client";

import { useState } from "react";
import { PhaseEditor, toDrafts, toPhases, type PhaseDraft } from "@/components/PhaseEditor";
import { RepopulationPlot } from "@/components/RepopulationPlot";
import { ErrorBox, ToolPanel } from "@/components/ToolPanel";
import { FormulaBlock } from "@/components/ui/FormulaBlock";
import { NumberField } from "@/components/ui/NumberField";
import { AnswerCheck, Presets } from "@/components/ui/Presets";
import { Readout } from "@/components/ui/Readout";
import { calcEQD2, overallTreatmentTime } from "@/domain/lq-model";
import { calculateModule2, type Module2Input, type Module2Output } from "@/domain/module2-repopulation";
import { MODULE2_PRESETS, type Expectation } from "@/domain/presets";
import { isPositive } from "@/domain/validation";
import { useFormFields } from "@/hooks/useFormFields";
import { fmt } from "@/lib/format";
import { module2Readout, module2Snapshot } from "@/reports/module2-report";

const FORMULA = String.raw`\mathrm{BED} = \vn \cdot \vd \left(1 + \dfrac{\vd}{\vab}\right) - \vK\,(\vT - \vTd)`;

const LEGEND = [
  { symbol: String.raw`\vn,\ \vd`, text: "Số phân liều và liều của mỗi phân liều (Gy)" },
  { symbol: String.raw`\vT`, text: "Thời gian xạ (ngày)" },
  { symbol: String.raw`\vTd`, text: "Thời gian bắt đầu tái sinh nhanh (ngày)" },
  { symbol: String.raw`\vK`, text: "Hệ số tái sinh nhanh (Gy BED/ngày)" },
];

const DEFAULTS = { T: "46", abT: "10", K: "0.462", Td: "21", abN: "3", KN: "0", TdN: "0", perDay: "1", perWeek: "5" };

export function Module2Panel({ hidden }: { hidden: boolean }) {
  const { fields, setField, setMany, numberOf } = useFormFields(DEFAULTS);
  const [phases, setPhases] = useState<PhaseDraft[]>([{ n: "35", d: "2" }]);
  const [expected, setExpected] = useState<Expectation<Module2Output> | null>(null);

  const input: Module2Input = {
    phases: toPhases(phases),
    T: numberOf("T"),
    tumor: { alphaBeta: numberOf("abT"), K: numberOf("K"), Tk: numberOf("Td") },
    normal: { alphaBeta: numberOf("abN"), K: numberOf("KN"), Tk: numberOf("TdN") },
  };
  const result = calculateModule2(input);

  const edited = <T,>(apply: (value: T) => void) => (value: T) => {
    setExpected(null);
    apply(value);
  };
  const field = (key: keyof typeof DEFAULTS) => edited(setField(key));
  const loadPreset = (index: number) => {
    const { values, expected: answer } = MODULE2_PRESETS[index];
    setPhases(toDrafts(values.phases));
    setMany({
      T: String(values.T),
      abT: String(values.abTumor),
      K: String(values.K),
      Td: String(values.Tk),
      abN: String(values.abNormal),
      KN: String(values.KNormal),
      TdN: String(values.TkNormal),
    });
    setExpected(answer);
  };
  const fillTreatmentDays = () => {
    const fractions = input.phases.reduce((sum, phase) => sum + (Number.isInteger(phase.n) ? phase.n : 0), 0);
    field("T")(String(overallTreatmentTime(fractions, numberOf("perDay"), numberOf("perWeek"))));
    document.getElementById("m2-T")?.focus();
  };

  const form = (
    <>
      <PhaseEditor idPrefix="m2" legend="Thông số liều" phases={phases} onChange={edited(setPhases)}>
        <NumberField id="m2-T" className="field field-gap" label="Thời gian xạ T (ngày)" value={fields.T} min={0} invalid={!isPositive(input.T, true)} onChange={field("T")} />
        <div className="helper">
          <div>
            <label htmlFor="m2-perday">Số phân liều mỗi ngày</label>
            <select id="m2-perday" value={fields.perDay} onChange={(e) => setField("perDay")(e.target.value)}>
              {["1", "2", "3"].map((v) => <option key={v}>{v}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="m2-perweek">Số ngày xạ mỗi tuần</label>
            <select id="m2-perweek" value={fields.perWeek} onChange={(e) => setField("perWeek")(e.target.value)}>
              {["5", "6", "7"].map((v) => <option key={v}>{v}</option>)}
            </select>
          </div>
          <button type="button" className="text-btn" onClick={fillTreatmentDays}>
            Tính số ngày
          </button>
        </div>
      </PhaseEditor>
      <fieldset>
        <legend>Đại lượng cho mô bướu</legend>
        <div className="two">
          <NumberField id="m2-abT" label="Tỷ số α/β mô bướu (Gy)" value={fields.abT} min={0.1} invalid={!isPositive(input.tumor.alphaBeta)} onChange={field("abT")} />
          <NumberField id="m2-K" label="Hệ số tái sinh nhanh K (Gy BED/ngày)" value={fields.K} min={0} invalid={!isPositive(input.tumor.K, true)} onChange={field("K")} />
        </div>
        <NumberField id="m2-Td" label={<>T<sub>trì hoãn</sub>: thời gian bắt đầu tái sinh nhanh (ngày)</>} value={fields.Td} min={0} invalid={!isPositive(input.tumor.Tk, true)} onChange={field("Td")} />
        <p className="hint">Các ví dụ trong sách Hall dùng K = 0,462 Gy BED/ngày.</p>
      </fieldset>
      <fieldset>
        <legend>
          Đại lượng cho mô lành <small>(có thể bỏ qua)</small>
        </legend>
        <div className="two">
          <NumberField id="m2-abN" label="Tỷ số α/β mô lành (Gy)" value={fields.abN} min={0.1} invalid={!isPositive(input.normal.alphaBeta)} onChange={field("abN")} />
          <NumberField id="m2-KN" label={<>Hệ số hiệu chỉnh mô lành K<sub>mô lành</sub> (Gy BED/ngày)</>} value={fields.KN} min={0} invalid={!isPositive(input.normal.K, true)} onChange={field("KN")} />
        </div>
        <NumberField id="m2-TdN" label={<>T<sub>trì hoãn, mô lành</sub> (ngày)</>} value={fields.TdN} min={0} invalid={!isPositive(input.normal.Tk, true)} onChange={field("TdN")} />
        <p className="hint">
          Mô lành đáp ứng muộn hầu như không tái sinh trong thời gian xạ trị, nên thường để K<sub>mô lành</sub> = 0.
        </p>
      </fieldset>
    </>
  );

  return (
    <ToolPanel
      moduleId={2}
      hidden={hidden}
      formula={<FormulaBlock long tex={FORMULA} legend={LEGEND} />}
      presets={<Presets title="Ví dụ trong sách Hall:" labels={MODULE2_PRESETS.map((p) => p.label)} onPick={loadPreset} />}
      form={form}
      results={
        <>
          {result.ok ? <Module2Results input={input} output={result.value} /> : <ErrorBox message={result.error} />}
          <AnswerCheck expected={expected} output={result.ok ? result.value : null} />
        </>
      }
      snapshot={result.ok ? module2Snapshot(input, result.value) : null}
    />
  );
}

function Module2Results({ input, output }: { input: Module2Input; output: Module2Output }) {
  const { tumor } = output;
  const eqd2 = fmt(calcEQD2(tumor.effectiveBed, input.tumor.alphaBeta), 1);
  return (
    <>
      <div className="plain">
        {tumor.elapsedDays > 0 ? (
          <>
            Liệu trình kéo dài <b>{fmt(tumor.elapsedDays, 0)} ngày</b> sau thời điểm bắt đầu tái sinh nhanh, nên mất{" "}
            <span className="warn">
              <b>{fmt(tumor.loss, 1)} Gy</b>
            </span>
            . Tác dụng còn lại lên mô bướu tương đương <b>{eqd2} Gy</b> xạ chuẩn.
          </>
        ) : (
          <>
            Liệu trình kết thúc trước thời điểm bắt đầu tái sinh nhanh, nên <b>không mất liều</b>. Tác dụng lên mô bướu tương đương{" "}
            <b>{eqd2} Gy</b> xạ chuẩn.
          </>
        )}
      </div>
      <Readout rows={module2Readout(input, output)} />
      <RepopulationPlot grossBed={tumor.grossBed} K={input.tumor.K} Tk={input.tumor.Tk} T={input.T} />
    </>
  );
}
