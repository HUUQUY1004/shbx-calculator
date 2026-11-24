"use client";

import { Dna, Layers } from "lucide-react";
import { GroupedBarChart } from "@/components/charts/GroupedBarChart";
import { useChartPalette } from "@/components/charts/chartPalette";
import { ModuleShell } from "@/components/layout/ModuleShell";
import { Callout } from "@/components/ui/Callout";
import { Card } from "@/components/ui/Card";
import { Formula } from "@/components/ui/Formula";
import { NumberField } from "@/components/ui/NumberField";
import { StatTile } from "@/components/ui/StatTile";
import { useFormFields } from "@/hooks/useFormFields";
import { fixed } from "@/lib/format";
import { calculateModule1, Module1Input, Module1Output } from "@/domain/module1-bed";

export function Module1Panel() {
  const { fields, setField, numberOf } = useFormFields({ n: "35", d: "2.0", abTumor: "10", abNormal: "3" });
  const input: Module1Input = { n: numberOf("n"), d: numberOf("d"), abTumor: numberOf("abTumor"), abNormal: numberOf("abNormal") };
  const result = calculateModule1(input);

  const formula = (
    <Formula standalone>
      <div>BED = n × d × [1 + d / (α/β)]</div>
      <div>EQD2 = BED / [1 + 2 / (α/β)]</div>
    </Formula>
  );

  const inputs = (
    <>
      <Card title="Phác đồ xạ trị" icon={Layers}>
        <div className="grid gap-4 sm:grid-cols-2">
          <NumberField id="m1_n" label="Số phân liều (n)" unit="fx" value={fields.n} onChange={setField("n")} min={1} step={1} />
          <NumberField id="m1_d" label="Liều mỗi phân liều (d)" unit="Gy" value={fields.d} onChange={setField("d")} min={0.1} step={0.1} />
        </div>
      </Card>
      <Card title="Tham số sinh học α/β" description="Chọn theo loại u và mô/endpoint cụ thể" icon={Dna}>
        <div className="grid gap-4 sm:grid-cols-2">
          <NumberField id="m1_ab_tumor" label="α/β mô bướu" unit="Gy" value={fields.abTumor} onChange={setField("abTumor")} min={0.5} step={0.5} />
          <NumberField id="m1_ab_normal" label="α/β mô lành" unit="Gy" value={fields.abNormal} onChange={setField("abNormal")} min={0.5} step={0.5} />
        </div>
      </Card>
    </>
  );

  return (
    <ModuleShell
      formula={formula}
      inputs={inputs}
      error={result.ok ? undefined : result.error}
      results={result.ok && <Module1Results output={result.value} input={input} />}
    />
  );
}

function Module1Results({ output, input }: { output: Module1Output; input: Module1Input }) {
  const palette = useChartPalette();
  const { totalDose, tumor, normal } = output;
  const series = [
    { key: "tumor", name: `Mô bướu (α/β = ${tumor.alphaBeta})`, color: palette.series[0] },
    { key: "normal", name: `Mô lành (α/β = ${normal.alphaBeta})`, color: palette.series[1] },
  ];
  const data = [
    { metric: "Tổng liều D", tumor: totalDose, normal: totalDose },
    { metric: "BED", tumor: tumor.bed, normal: normal.bed },
    { metric: "EQD2", tumor: tumor.eqd2, normal: normal.eqd2 },
  ];

  return (
    <>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <StatTile
          highlight
          className="col-span-2 sm:col-span-1"
          swatch={palette.series[0]}
          label="BED mô bướu"
          value={fixed(tumor.bed)}
          unit={<>Gy<sub>{tumor.alphaBeta}</sub></>}
          sub={<>EQD2 = <strong>{fixed(tumor.eqd2)} Gy</strong></>}
        />
        <StatTile
          swatch={palette.series[1]}
          label="BED mô lành"
          value={fixed(normal.bed)}
          unit={<>Gy<sub>{normal.alphaBeta}</sub></>}
          sub={<>EQD2 = <strong>{fixed(normal.eqd2)} Gy</strong></>}
        />
        <StatTile label="Tổng liều vật lý" value={fixed(totalDose)} unit="Gy" sub={`${input.n} fx × ${input.d} Gy`} />
      </div>
      <Card title="So sánh liều sinh học" description="Không xét yếu tố thời gian T">
        <GroupedBarChart data={data} categoryKey="metric" series={series} unit="Gy" />
      </Card>
      <Callout>
        BED và EQD2 là các đại lượng mô hình hóa sinh học dựa trên mô hình LQ. Giá trị α/β = 10 Gy cho u và 3 Gy cho mô đáp ứng
        muộn thường được dùng làm ví dụ minh họa, không phải hằng số đúng cho mọi khối u hoặc mọi cơ quan.
      </Callout>
    </>
  );
}
