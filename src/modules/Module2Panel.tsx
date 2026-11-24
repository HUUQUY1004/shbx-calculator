"use client";

import { HeartPulse, Layers, Target } from "lucide-react";
import { TimelineChart } from "@/components/charts/TimelineChart";
import { useChartPalette } from "@/components/charts/chartPalette";
import { ModuleShell } from "@/components/layout/ModuleShell";
import { Callout } from "@/components/ui/Callout";
import { Card } from "@/components/ui/Card";
import { Formula } from "@/components/ui/Formula";
import { NumberField } from "@/components/ui/NumberField";
import { StatTile } from "@/components/ui/StatTile";
import { useFormFields } from "@/hooks/useFormFields";
import { fixed } from "@/lib/format";
import { bedTimeline, calculateModule2, Module2Input, Module2Output } from "@/domain/module2-repopulation";

const DEFAULTS = { n: "35", d: "2.0", T: "35", abTumor: "10", kTumor: "0", tkTumor: "0", abNormal: "3", kNormal: "0", tkNormal: "0" };

export function Module2Panel() {
  const { fields, setField, numberOf } = useFormFields(DEFAULTS);
  const input: Module2Input = {
    n: numberOf("n"),
    d: numberOf("d"),
    T: numberOf("T"),
    tumor: { alphaBeta: numberOf("abTumor"), K: numberOf("kTumor"), Tk: numberOf("tkTumor") },
    normal: { alphaBeta: numberOf("abNormal"), K: numberOf("kNormal"), Tk: numberOf("tkNormal") },
  };
  const result = calculateModule2(input);

  const formula = (
    <Formula standalone>
      BED = n × d × [1 + d / (α/β)] − K × (T − T<sub>trì hoãn</sub>)
    </Formula>
  );

  const inputs = (
    <>
      <Card title="Liều & thời gian xạ" icon={Layers}>
        <div className="grid gap-4 sm:grid-cols-3">
          <NumberField id="m2_n" label="Số phân liều (n)" unit="fx" value={fields.n} onChange={setField("n")} min={1} step={1} />
          <NumberField id="m2_d" label="Liều/phân liều (d)" unit="Gy" value={fields.d} onChange={setField("d")} min={0.1} step={0.1} />
          <NumberField id="m2_T" label="Thời gian xạ (T)" unit="ngày" value={fields.T} onChange={setField("T")} min={1} step={1} />
        </div>
      </Card>
      <Card title="Mô bướu" description="Thường tăng sinh & có thể tăng sinh nhanh" icon={Target}>
        <div className="grid gap-4 sm:grid-cols-3">
          <NumberField id="m2_ab_tumor" label="α/β" unit="Gy" value={fields.abTumor} onChange={setField("abTumor")} min={0.5} step={0.5} />
          <NumberField id="m2_K_tumor" label="K" unit="Gy/ngày" value={fields.kTumor} onChange={setField("kTumor")} min={0} step={0.05} />
          <NumberField id="m2_T_delay" label={<>T<sub>trì hoãn</sub></>} unit="ngày" value={fields.tkTumor} onChange={setField("tkTumor")} min={0} step={1} />
        </div>
        <p className="mt-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          Nhập K = 0 nếu chưa có giá trị phù hợp cho loại u. T<sub>trì hoãn</sub> cần chọn theo dữ liệu của loại u, không mặc định 21
          ngày cho mọi bệnh.
        </p>
      </Card>
      <Card title="Mô lành" description="Chọn mô/endpoint cụ thể" icon={HeartPulse}>
        <div className="grid gap-4 sm:grid-cols-3">
          <NumberField id="m2_ab_normal" label="α/β" unit="Gy" value={fields.abNormal} onChange={setField("abNormal")} min={0.5} step={0.5} />
          <NumberField id="m2_K_normal" label={<>K<sub>mô lành</sub></>} unit="Gy/ngày" value={fields.kNormal} onChange={setField("kNormal")} min={0} step={0.05} />
          <NumberField id="m2_T_delay_normal" label={<>T<sub>trì hoãn</sub></>} unit="ngày" value={fields.tkNormal} onChange={setField("tkNormal")} min={0} step={1} />
        </div>
        <p className="mt-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
          Đặt 0 nếu mô hình không xét tái sinh cho mô/endpoint này. Không mặc định rằng mọi mô lành đều không tái sinh.
        </p>
      </Card>
    </>
  );

  return (
    <ModuleShell
      formula={formula}
      inputs={inputs}
      error={result.ok ? undefined : result.error}
      results={result.ok && <Module2Results output={result.value} input={input} />}
    />
  );
}

// Avoids a meaningless "−0.00 Gy" when repopulation is not applied.
function lossSummary(grossBed: number, loss: number): string {
  return loss > 0 ? `Gốc ${fixed(grossBed)} Gy · tái sinh −${fixed(loss)} Gy` : "Không trừ tái sinh";
}

function Module2Results({ output, input }: { output: Module2Output; input: Module2Input }) {
  const palette = useChartPalette();
  const { tumor, normal } = output;
  const maxDay = Math.ceil(Math.max(input.T, input.tumor.Tk, input.normal.Tk) * 1.5);
  const series = [
    { key: "tumor", name: `Mô bướu (α/β = ${input.tumor.alphaBeta})`, color: palette.series[0] },
    { key: "normal", name: `Mô lành (α/β = ${input.normal.alphaBeta})`, color: palette.series[1] },
  ];
  const markers = [
    { day: input.T, label: `T = ${input.T}`, emphasis: true },
    ...(input.tumor.K > 0 && input.tumor.Tk > 0 ? [{ day: input.tumor.Tk, label: `Tₖ u = ${input.tumor.Tk}` }] : []),
  ];

  return (
    <>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
        <StatTile
          highlight
          className="col-span-2 sm:col-span-1"
          swatch={palette.series[0]}
          label="BED mô bướu hiệu dụng"
          value={fixed(tumor.effectiveBed)}
          unit={<>Gy<sub>{input.tumor.alphaBeta}</sub></>}
          sub={lossSummary(tumor.grossBed, tumor.loss)}
        />
        <StatTile
          label="Số ngày tái sinh"
          value={fixed(tumor.elapsedDays)}
          unit="ngày"
          sub={<>T = {input.T} · T<sub>k</sub> = {input.tumor.Tk} · K = {input.tumor.K}</>}
        />
        <StatTile
          swatch={palette.series[1]}
          label="BED mô lành hiệu dụng"
          value={fixed(normal.effectiveBed)}
          unit={<>Gy<sub>{input.normal.alphaBeta}</sub></>}
          sub={lossSummary(normal.grossBed, normal.loss)}
        />
      </div>
      <Card title="BED hiệu dụng theo thời gian điều trị" description="Cùng tổng liều, kéo dài hoặc rút ngắn thời gian xạ">
        <TimelineChart data={bedTimeline(input, maxDay)} series={series} markers={markers} unit="Gy" />
      </Card>
      <Callout tone="warning">
        Mô hình chỉ trừ phần hiệu chỉnh sau thời điểm T<sub>k</sub>. K = 0 nghĩa là không áp dụng hiệu chỉnh tái sinh. Việc chọn
        K và T<sub>k</sub> cần dựa trên loại mô và bằng chứng phù hợp; mô đáp ứng sớm và muộn không nên mặc định dùng chung giả
        định.
      </Callout>
    </>
  );
}
