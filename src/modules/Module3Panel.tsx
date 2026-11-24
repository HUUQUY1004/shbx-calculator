"use client";

import { useState } from "react";
import { FlaskConical, History, Sparkles } from "lucide-react";
import { ModuleShell } from "@/components/layout/ModuleShell";
import { Card } from "@/components/ui/Card";
import { Formula } from "@/components/ui/Formula";
import { NumberField } from "@/components/ui/NumberField";
import { Segmented } from "@/components/ui/Segmented";
import { useFormFields } from "@/hooks/useFormFields";
import { calculateModule3, ConversionMode, Module3Input } from "@/domain/module3-conversion";
import { Module3Results } from "./Module3Results";

type RepopMode = "off" | "on";

const DEFAULTS = { n1: "35", d1: "2.0", T1: "47", ab: "10", K: "0", Tk: "0", n2: "40", d2: "1.6", T2: "28" };

function ConversionFormula({ withRepop }: { withRepop: boolean }) {
  if (!withRepop) {
    return (
      <Formula standalone>
        n<sub>1</sub>·d<sub>1</sub>·[1 + d<sub>1</sub>/(α/β)] = n<sub>2</sub>·d<sub>2</sub>·[1 + d<sub>2</sub>/(α/β)]
      </Formula>
    );
  }
  return (
    <Formula standalone>
      <div>
        n<sub>1</sub>·d<sub>1</sub>·[1 + d<sub>1</sub>/(α/β)] − K·(T<sub>1</sub> − T<sub>trì hoãn</sub>)
      </div>
      <div>
        = n<sub>2</sub>·d<sub>2</sub>·[1 + d<sub>2</sub>/(α/β)] − K·(T<sub>2</sub> − T<sub>trì hoãn</sub>)
      </div>
    </Formula>
  );
}

export function Module3Panel() {
  const { fields, setField, numberOf } = useFormFields(DEFAULTS);
  const [repopMode, setRepopMode] = useState<RepopMode>("off");
  const [mode, setMode] = useState<ConversionMode>("find_d2");
  const withRepop = repopMode === "on";

  const input: Module3Input = {
    n1: numberOf("n1"),
    d1: numberOf("d1"),
    alphaBeta: numberOf("ab"),
    mode,
    n2: numberOf("n2"),
    d2: numberOf("d2"),
    repopulation: withRepop ? { T1: numberOf("T1"), T2: numberOf("T2"), K: numberOf("K"), Tk: numberOf("Tk") } : null,
  };
  const result = calculateModule3(input);

  const inputs = (
    <>
      <Card title="Chế độ quy đổi" icon={FlaskConical}>
        <Segmented
          label="Tái sinh"
          value={repopMode}
          onChange={setRepopMode}
          options={[
            { value: "off", label: "Không tính tái sinh" },
            { value: "on", label: "Có tính tái sinh" },
          ]}
        />
      </Card>

      <Card title="Phác đồ gốc" icon={History}>
        <div className="grid gap-4 sm:grid-cols-2">
          <NumberField id="m3_n1" label="Số phân liều (n₁)" unit="fx" value={fields.n1} onChange={setField("n1")} min={1} step={1} />
          <NumberField id="m3_d1" label="Liều/phân liều (d₁)" unit="Gy" value={fields.d1} onChange={setField("d1")} min={0.1} step={0.1} />
          <NumberField id="m3_ab" label="α/β dùng để quy đổi" unit="Gy" value={fields.ab} onChange={setField("ab")} min={0.5} step={0.5} />
          {withRepop && (
            <NumberField id="m3_T1" label="Thời gian xạ gốc (T₁)" unit="ngày" value={fields.T1} onChange={setField("T1")} min={1} step={1} />
          )}
        </div>
        {withRepop && (
          <div className="mt-4 grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2 dark:border-white/5">
            <NumberField id="m3_K" label="Hệ số tái sinh K" unit="Gy/ngày" value={fields.K} onChange={setField("K")} min={0} step={0.05} />
            <NumberField id="m3_Tk" label={<>T<sub>trì hoãn</sub></>} unit="ngày" value={fields.Tk} onChange={setField("Tk")} min={0} step={1} />
          </div>
        )}
      </Card>

      <Card title="Phác đồ mới" icon={Sparkles}>
        <div className="space-y-4">
          <Segmented
            label="Ẩn số cần tìm"
            value={mode}
            onChange={setMode}
            options={[
              { value: "find_d2", label: "Biết n₂ → tìm d₂" },
              { value: "find_n2", label: "Biết d₂ → tìm n₂" },
            ]}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            {mode === "find_d2" ? (
              <NumberField id="m3_n2" label="Số phân liều mới (n₂)" unit="fx" value={fields.n2} onChange={setField("n2")} min={1} step={1} />
            ) : (
              <NumberField id="m3_d2" label="Liều/phân liều mới (d₂)" unit="Gy" value={fields.d2} onChange={setField("d2")} min={0.1} step={0.05} />
            )}
            {withRepop && (
              <NumberField id="m3_T2" label="Thời gian xạ mới (T₂)" unit="ngày" value={fields.T2} onChange={setField("T2")} min={1} step={1} />
            )}
          </div>
        </div>
      </Card>
    </>
  );

  return (
    <ModuleShell
      formula={<ConversionFormula withRepop={withRepop} />}
      inputs={inputs}
      error={result.ok ? undefined : result.error}
      results={result.ok && <Module3Results output={result.value} input={input} />}
    />
  );
}
