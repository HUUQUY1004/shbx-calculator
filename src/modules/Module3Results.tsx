import { ArrowRight } from "lucide-react";
import { GroupedBarChart } from "@/components/charts/GroupedBarChart";
import { useChartPalette } from "@/components/charts/chartPalette";
import { Callout } from "@/components/ui/Callout";
import { Card } from "@/components/ui/Card";
import { StatTile } from "@/components/ui/StatTile";
import { fixed, signed } from "@/lib/format";
import { LATE_TISSUE_ALPHA_BETA, Module3Input, Module3Output } from "@/domain/module3-conversion";

interface Module3ResultsProps {
  output: Module3Output;
  input: Module3Input;
}

function PlanBanner({ input, output }: Module3ResultsProps) {
  const newPlan = input.mode === "find_d2" ? `${output.n2} fx × ${fixed(output.d2, 3)} Gy` : `${fixed(output.n2)} fx × ${output.d2} Gy`;
  return (
    <div className="animate-fade-up rounded-2xl bg-gradient-to-br from-brand-600 to-brand-900 p-5 text-white shadow-lg shadow-brand-600/20">
      <div className="text-xs font-medium text-brand-100">
        {input.repopulation ? "Phác đồ đẳng hiệu (có hiệu chỉnh tái sinh)" : "Phác đồ đẳng hiệu (không hiệu chỉnh tái sinh)"}
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3 text-lg font-semibold sm:text-xl">
        <span className="rounded-xl bg-white/10 px-3 py-1.5 tabular-nums">
          {input.n1} fx × {input.d1} Gy
        </span>
        <ArrowRight className="size-5 text-brand-200" aria-hidden />
        <span className="rounded-xl bg-white px-3 py-1.5 tabular-nums text-brand-900" data-testid="new-plan">
          {newPlan}
        </span>
      </div>
      <div className="mt-3 text-xs text-brand-100/90">
        Tổng liều vật lý mới {fixed(output.totalDose2)} Gy
        {input.repopulation && ` · T₁ = ${input.repopulation.T1} ngày → T₂ = ${input.repopulation.T2} ngày`}
      </div>
      {output.rounding && (
        <div className="mt-4 rounded-xl bg-white/10 px-3.5 py-2.5 text-[13px] leading-relaxed">
          n₂ = {fixed(output.n2)} không nguyên. Nếu làm tròn gần nhất thành <strong>{output.rounding.nearestFractions} fx</strong>,
          BED ≈ {fixed(output.rounding.roundedBed)} Gy<sub>{input.alphaBeta}</sub> (chênh {signed(output.rounding.bedDifference)} Gy).
        </div>
      )}
    </div>
  );
}

function ConversionNote({ input }: { input: Module3Input }) {
  return (
    <Callout tone="warning">
      Đẳng hiệu BED theo α/β đã chọn không đồng nghĩa hai phác đồ có độc tính mô lành như nhau. Cần đánh giá riêng từng
      mô/endpoint; nếu số phân liều tính ra không nguyên, phải chọn số nguyên khả thi và tính lại BED.
      {input.repopulation && " Giả định mô hình này không tự mô tả sửa chữa không hoàn toàn giữa các phân liều trong cùng ngày."}
    </Callout>
  );
}

export function Module3Results({ output, input }: Module3ResultsProps) {
  const palette = useChartPalette();
  const lateAb = LATE_TISSUE_ALPHA_BETA;
  const lateDiff = output.lateBedNew - output.lateBedOriginal;
  const series = [
    { key: "original", name: "Phác đồ gốc", color: palette.series[0] },
    { key: "converted", name: "Phác đồ mới", color: palette.series[1] },
  ];
  const data = [
    { metric: `BED (α/β = ${input.alphaBeta})`, original: output.targetBed, converted: output.targetBed },
    { metric: `BED mô muộn (α/β = ${lateAb})`, original: output.lateBedOriginal, converted: output.lateBedNew },
  ];

  return (
    <>
      <PlanBanner input={input} output={output} />
      <div className="grid gap-4 sm:grid-cols-2">
        <StatTile
          label={`BED mục tiêu (α/β = ${input.alphaBeta} Gy)`}
          value={fixed(output.targetBed)}
          unit={<>Gy<sub>{input.alphaBeta}</sub></>}
          sub="Giữ nguyên giữa hai phác đồ"
        />
        <StatTile
          label={`BED mô đáp ứng muộn (α/β = ${lateAb} Gy)`}
          value={fixed(output.lateBedNew)}
          unit={<>Gy<sub>{lateAb}</sub></>}
          sub={
            <>
              Gốc {fixed(output.lateBedOriginal)} Gy<sub>{lateAb}</sub> · chênh <strong>{signed(lateDiff)}</strong> Gy<sub>{lateAb}</sub>
            </>
          }
        />
      </div>
      <Card title="Đối chiếu hai phác đồ" description="BED khối u được giữ nguyên; BED mô muộn thay đổi theo liều mỗi phân liều">
        <GroupedBarChart data={data} categoryKey="metric" series={series} unit="Gy" />
      </Card>
      <ConversionNote input={input} />
    </>
  );
}
