"use client";

import { AlertOctagon, ClipboardList, Dna } from "lucide-react";
import { StackedBarChart } from "@/components/charts/StackedBarChart";
import { useChartPalette } from "@/components/charts/chartPalette";
import { ModuleShell } from "@/components/layout/ModuleShell";
import { Callout } from "@/components/ui/Callout";
import { Card } from "@/components/ui/Card";
import { Formula } from "@/components/ui/Formula";
import { NumberField } from "@/components/ui/NumberField";
import { StatTile } from "@/components/ui/StatTile";
import { useFormFields } from "@/hooks/useFormFields";
import { fixed } from "@/lib/format";
import { calculateModule4, Module4Input, Module4Output } from "@/domain/module4-correction";

const DEFAULTS = { np: "30", dp: "1.8", DpCustom: "", ne: "5", de: "2.0", DeCustom: "", ab: "10" };

// An empty override box means "derive the total automatically".
function optionalNumber(raw: string): number | null {
  return raw.trim() === "" ? null : Number(raw);
}

export function Module4Panel() {
  const { fields, setField, numberOf } = useFormFields(DEFAULTS);
  const input: Module4Input = {
    np: numberOf("np"),
    dp: numberOf("dp"),
    DpOverride: optionalNumber(fields.DpCustom),
    ne: numberOf("ne"),
    de: numberOf("de"),
    DeOverride: optionalNumber(fields.DeCustom),
    alphaBeta: numberOf("ab"),
  };
  const result = calculateModule4(input);

  const formula = (
    <Formula
      standalone
      note={
        <>
          Từ cân bằng D<sub>p</sub>·[1 + d<sub>p</sub>/(α/β)] = D<sub>e</sub>·[1 + d<sub>e</sub>/(α/β)] + D<sub>c</sub>·[1 +
          d<sub>c</sub>/(α/β)], với D<sub>c</sub> = D<sub>p</sub> − D<sub>e</sub>.
        </>
      }
    >
      d<sub>c</sub> = (D<sub>p</sub>·d<sub>p</sub> − D<sub>e</sub>·d<sub>e</sub>) / (D<sub>p</sub> − D<sub>e</sub>)
    </Formula>
  );

  const inputs = (
    <>
      <Card title="Theo kế hoạch" icon={ClipboardList}>
        <div className="grid gap-4 sm:grid-cols-3">
          <NumberField id="m4_np" label={<>Số phân liều n<sub>p</sub></>} unit="fx" value={fields.np} onChange={setField("np")} min={1} step={1} />
          <NumberField id="m4_dp" label={<>Liều/phân liều d<sub>p</sub></>} unit="Gy" value={fields.dp} onChange={setField("dp")} min={0.1} step={0.05} />
          <NumberField id="m4_Dp_custom" label={<>Tổng liều D<sub>p</sub></>} unit="Gy" value={fields.DpCustom} onChange={setField("DpCustom")} step={0.1} placeholder="Tự động" />
        </div>
      </Card>
      <Card title="Phần liều đã chiếu sai" icon={AlertOctagon}>
        <div className="grid gap-4 sm:grid-cols-3">
          <NumberField id="m4_ne" label={<>Số phân liều n<sub>e</sub></>} unit="fx" value={fields.ne} onChange={setField("ne")} min={1} step={1} />
          <NumberField id="m4_de" label={<>Liều/phân liều d<sub>e</sub></>} unit="Gy" value={fields.de} onChange={setField("de")} min={0.1} step={0.05} />
          <NumberField id="m4_De_custom" label={<>Tổng liều D<sub>e</sub></>} unit="Gy" value={fields.DeCustom} onChange={setField("DeCustom")} step={0.1} placeholder="Tự động" />
        </div>
        <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">Để trống tổng liều để tự tính bằng n × d.</p>
      </Card>
      <Card title="Thông số sinh học đối chiếu" icon={Dna}>
        <NumberField
          id="m4_ab"
          label="Tỷ số α/β"
          unit="Gy"
          value={fields.ab}
          onChange={setField("ab")}
          min={0.5}
          step={0.5}
          hint="Đối chiếu BED trên khối u (α/β = 10) hoặc cơ quan lành (α/β = 3)"
        />
      </Card>
    </>
  );

  return (
    <ModuleShell
      formula={formula}
      inputs={inputs}
      error={result.ok ? undefined : result.error}
      results={result.ok && <Module4Results output={result.value} alphaBeta={input.alphaBeta} />}
    />
  );
}

function Module4Results({ output, alphaBeta }: { output: Module4Output; alphaBeta: number }) {
  const palette = useChartPalette();
  const series = [
    { key: "planned", name: "Theo kế hoạch", color: palette.series[0] },
    { key: "erroneous", name: "Đã chiếu sai", color: palette.series[1] },
    { key: "correction", name: "Phần hiệu chỉnh", color: palette.series[2] },
  ];
  const data = [
    { plan: "Kế hoạch", planned: output.plannedBed },
    { plan: "Sai + hiệu chỉnh", erroneous: output.erroneousBed, correction: output.correctionBed },
  ];

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        <StatTile
          highlight
          label="Liều/phân liều hiệu chỉnh (lý thuyết)"
          value={fixed(output.dc, 3)}
          unit="Gy"
          sub={
            <>
              D<sub>p</sub> = {fixed(output.Dp)} · D<sub>e</sub> = {fixed(output.De)} · D<sub>c</sub> = {fixed(output.Dc)} Gy
            </>
          }
        />
        <StatTile
          label="Số phân liều hiệu chỉnh (lý thuyết)"
          value={fixed(output.ncExact)}
          unit="fx"
          sub={
            <>
              n<sub>c</sub> = D<sub>c</sub> / d<sub>c</sub>, có thể không nguyên
            </>
          }
        />
      </div>
      <Card title={`Cân bằng BED (α/β = ${alphaBeta} Gy)`} description="Tổng BED sau hiệu chỉnh khớp với kế hoạch ban đầu">
        <StackedBarChart data={data} categoryKey="plan" series={series} unit="Gy" />
      </Card>
      <Callout tone="warning">
        Kết quả là nghiệm lý thuyết của phép cân bằng BED theo α/β = {alphaBeta} Gy, giả định các phân liều sai có cùng dₑ và không
        xét yếu tố thời gian hay sửa chữa không hoàn toàn. Đây không phải chỉ định điều trị; mọi sai sót liều thực tế phải được bác sĩ
        xạ trị và chuyên gia vật lý y khoa đánh giá trước khi xử trí.
      </Callout>
    </>
  );
}
