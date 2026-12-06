import { useEffect, useRef, type ReactNode } from "react";
import type { Phase } from "@/domain/lq-model";
import { isFractionCount, isPositive } from "@/domain/validation";
import { parseNumber } from "@/lib/format";
import { NumberInput } from "./ui/NumberField";

export interface PhaseDraft {
  n: string;
  d: string;
}

export const NEW_PHASE: PhaseDraft = { n: "12", d: "1.5" };

export function toPhases(drafts: PhaseDraft[]): Phase[] {
  return drafts.map((draft) => ({ n: parseNumber(draft.n), d: parseNumber(draft.d) }));
}

export function toDrafts(phases: Phase[]): PhaseDraft[] {
  return phases.map((phase) => ({ n: String(phase.n), d: String(phase.d) }));
}

interface PhaseEditorProps {
  idPrefix: string;
  legend: string;
  phases: PhaseDraft[];
  onChange: (phases: PhaseDraft[]) => void;
  children?: ReactNode;
}

export function PhaseEditor({ idPrefix, legend, phases, onChange, children }: PhaseEditorProps) {
  const pendingFocus = useRef<number | null>(null);

  // Moves focus into the phase the user just added, once it is rendered.
  useEffect(() => {
    if (pendingFocus.current === null) return;
    document.getElementById(`${idPrefix}-n${pendingFocus.current}`)?.focus();
    pendingFocus.current = null;
  }, [phases.length, idPrefix]);

  const update = (index: number, key: keyof PhaseDraft, value: string) =>
    onChange(phases.map((phase, i) => (i === index ? { ...phase, [key]: value } : phase)));
  const remove = (index: number) => onChange(phases.filter((_, i) => i !== index));
  const add = () => {
    pendingFocus.current = phases.length;
    onChange([...phases, NEW_PHASE]);
  };

  return (
    <fieldset className="phases">
      <legend>{legend}</legend>
      <div className="phase-head" aria-hidden="true">
        <span />
        <span>Số phân liều (n)</span>
        <span>Liều của mỗi phân liều d (Gy)</span>
        <span />
      </div>
      <div className="phase-rows">
        {phases.map((phase, index) => (
          <div className="phase-row" key={index}>
            <span className="pname">Pha {index + 1}</span>
            <NumberInput
              id={`${idPrefix}-n${index}`}
              value={phase.n}
              integer
              min={1}
              invalid={!isFractionCount(parseNumber(phase.n))}
              ariaLabel={`Pha ${index + 1}: số phân liều`}
              onChange={(value) => update(index, "n", value)}
            />
            <NumberInput
              id={`${idPrefix}-d${index}`}
              value={phase.d}
              min={0.01}
              invalid={!isPositive(parseNumber(phase.d))}
              ariaLabel={`Pha ${index + 1}: liều của mỗi phân liều (Gy)`}
              onChange={(value) => update(index, "d", value)}
            />
            {phases.length > 1 ? (
              <button type="button" className="icon-btn" aria-label={`Xóa pha ${index + 1}`} onClick={() => remove(index)}>
                ×
              </button>
            ) : (
              <span />
            )}
          </div>
        ))}
      </div>
      <button type="button" className="text-btn" onClick={add}>
        Thêm pha
      </button>
      {children}
    </fieldset>
  );
}
