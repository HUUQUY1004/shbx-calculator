"use client";

import { useState } from "react";
import { ErrorBox, ToolPanel } from "@/components/ToolPanel";
import { FormulaBlock } from "@/components/ui/FormulaBlock";
import { NumberField } from "@/components/ui/NumberField";
import { AnswerCheck, Presets } from "@/components/ui/Presets";
import { Readout } from "@/components/ui/Readout";
import { Tex } from "@/components/ui/Tex";
import { calculateModule4, type Module4Input, type Module4Output } from "@/domain/module4-correction";
import { MODULE4_PRESETS, type Expectation } from "@/domain/presets";
import { isFractionCount, isPositive } from "@/domain/validation";
import { useFormFields } from "@/hooks/useFormFields";
import { fmt, signed } from "@/lib/format";
import { module4Readout, module4Snapshot } from "@/reports/module4-report";

const FORMULA = String.raw`\begin{gathered} \begin{aligned} \vDp\left(1 + \dfrac{\vdp}{\vab}\right) &= \vDe\left(1 + \dfrac{\vde}{\vab}\right) \\[6pt] &\quad + (\vDp - \vDe)\left(1 + \dfrac{\vdc}{\vab}\right) \end{aligned} \\[14pt] \Rightarrow\quad \vdc = \dfrac{\vDp \cdot \vdp - \vDe \cdot \vde}{\vDp - \vDe} \end{gathered}`;

const LEGEND = [
  { symbol: String.raw`\vDp,\ \vdp`, text: "Theo kế hoạch: tổng liều và liều của mỗi phân liều" },
  { symbol: String.raw`\vDe,\ \vde`, text: "Đã chiếu sai: tổng liều và liều của mỗi phân liều" },
  {
    symbol: String.raw`\vdc`,
    text: (
      <>
        Liều của mỗi phân liều cho phần còn lại; số phân liều còn lại{" "}
        <span className="m">
          <Tex tex={String.raw`\vnc = (\vDp - \vDe)/\vdc`} />
        </span>
      </>
    ),
  },
];

const DEFAULTS = { np: "30", dp: "1.8", ne: "5", de: "2", ab: "10" };

// Auto-filled total shown in the read-only boxes, blank while inputs are incomplete.
function totalText(count: number, dose: number): string {
  const total = count * dose;
  return Number.isFinite(total) ? String(+total.toFixed(6)) : "";
}

export function Module4Panel({ hidden }: { hidden: boolean }) {
  const { fields, setField, setMany, numberOf } = useFormFields(DEFAULTS);
  const [expected, setExpected] = useState<Expectation<Module4Output> | null>(null);

  const input: Module4Input = { np: numberOf("np"), dp: numberOf("dp"), ne: numberOf("ne"), de: numberOf("de"), alphaBeta: numberOf("ab") };
  const result = calculateModule4(input);

  const field = (key: keyof typeof DEFAULTS) => (value: string) => {
    setExpected(null);
    setField(key)(value);
  };
  const loadPreset = (index: number) => {
    const { values, expected: answer } = MODULE4_PRESETS[index];
    setMany({ np: String(values.np), dp: String(values.dp), ne: String(values.ne), de: String(values.de), ab: String(values.alphaBeta) });
    setExpected(answer);
  };

  const form = (
    <>
      <fieldset>
        <legend>Theo kế hoạch (<i>d</i><sub>p</sub>, <i>D</i><sub>p</sub>)</legend>
        <div className="two">
          <NumberField id="m4-np" integer min={1} value={fields.np} invalid={!isFractionCount(input.np)} onChange={field("np")}
            label={<>Số phân liều theo kế hoạch (<i>n</i><sub>p</sub>)</>} />
          <NumberField id="m4-dp" min={0.01} value={fields.dp} invalid={!isPositive(input.dp)} onChange={field("dp")}
            label={<>Liều mỗi phân liều theo kế hoạch <i>d</i><sub>p</sub> (Gy)</>} />
        </div>
        <NumberField id="m4-Dp" readOnly value={totalText(input.np, input.dp)}
          label={<>Tổng liều theo kế hoạch <i>D</i><sub>p</sub> (Gy) <span className="auto-tag">tự tính: <i>D</i><sub>p</sub> = <i>n</i><sub>p</sub> × <i>d</i><sub>p</sub></span></>} />
      </fieldset>
      <fieldset>
        <legend>Phần liều sai (<i>d</i><sub>e</sub>, <i>D</i><sub>e</sub>)</legend>
        <div className="two">
          <NumberField id="m4-ne" integer min={1} value={fields.ne} invalid={!isFractionCount(input.ne)} onChange={field("ne")}
            label={<>Số phân liều đã chiếu sai (<i>n</i><sub>e</sub>)</>} />
          <NumberField id="m4-de" min={0.01} value={fields.de} invalid={!isPositive(input.de)} onChange={field("de")}
            label={<>Liều mỗi phân liều sai <i>d</i><sub>e</sub> (Gy)</>} />
        </div>
        <NumberField id="m4-De" readOnly value={totalText(input.ne, input.de)}
          label={<>Tổng liều sai <i>D</i><sub>e</sub> (Gy) <span className="auto-tag">tự tính: <i>D</i><sub>e</sub> = <i>n</i><sub>e</sub> × <i>d</i><sub>e</sub></span></>} />
      </fieldset>
      <fieldset>
        <legend>Tỷ số α/β</legend>
        <NumberField id="m4-ab" min={0.1} value={fields.ab} invalid={!isPositive(input.alphaBeta)} onChange={field("ab")} label="Tỷ số α/β (Gy)" />
        <p className="hint">Dùng để kiểm tra độ lệch BED sau khi làm tròn số phân liều.</p>
      </fieldset>
    </>
  );

  return (
    <ToolPanel
      moduleId={4}
      hidden={hidden}
      formula={
        <>
          <FormulaBlock long tex={FORMULA} legend={LEGEND} />
          <p className="note-under">
            Khi giữ đúng tổng liều, α/β triệt tiêu ở hai vế nên{" "}
            <span className="m">
              <Tex tex={String.raw`\vdc`} />
            </span>{" "}
            không phụ thuộc α/β.
          </p>
        </>
      }
      presets={<Presets title="Ví dụ:" labels={MODULE4_PRESETS.map((p) => p.label)} onPick={loadPreset} />}
      form={form}
      results={
        <>
          {result.ok ? <Module4Results input={input} output={result.value} /> : <ErrorBox message={result.error} />}
          <AnswerCheck expected={expected} output={result.ok ? result.value : null} />
        </>
      }
      snapshot={result.ok ? module4Snapshot(input, result.value) : null}
    />
  );
}

function FractionStrip({ cells }: { cells: { kind: "p" | "e" | "c"; count: number }[] }) {
  return (
    <div className="strip" aria-hidden="true">
      {cells.flatMap(({ kind, count }) => Array.from({ length: count }, (_, i) => <i key={`${kind}${i}`} className={kind} />))}
    </div>
  );
}

function Module4Results({ input, output }: { input: Module4Input; output: Module4Output }) {
  const { np, dp, ne, de } = input;
  const { nRounded, dRounded, Dp, deviationPct } = output;
  return (
    <>
      <div className="plain">
        Đã lỡ chiếu {ne} phân liều × {fmt(de, 2)} Gy. Phần còn lại nên xạ{" "}
        <b>
          {nRounded} phân liều × {fmt(dRounded, 2)} Gy
        </b>
        . Khi đó tổng liều vẫn là {fmt(Dp, 1)} Gy và BED chỉ lệch {signed(deviationPct)}% so với kế hoạch.
      </div>
      <Readout rows={module4Readout(input, output)} />
      <div className="strip-box">
        <div className="strip-lbl">
          Kế hoạch: {np} phân liều × {fmt(dp, 2)} Gy
        </div>
        <FractionStrip cells={[{ kind: "p", count: np }]} />
        <div className="strip-lbl">
          Thực tế: {ne} phân liều sai (hồng), sau đó {nRounded} phân liều × {fmt(dRounded, 2)} Gy (xanh)
        </div>
        <FractionStrip cells={[{ kind: "e", count: ne }, { kind: "c", count: nRounded }]} />
      </div>
    </>
  );
}
