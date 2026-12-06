import { describe, expect, it } from "vitest";
import { calculateModule1 } from "@/domain/module1-bed";
import { calculateModule2 } from "@/domain/module2-repopulation";
import { calculateModule3 } from "@/domain/module3-conversion";
import { calculateModule4 } from "@/domain/module4-correction";
import { MODULE1_PRESETS, MODULE2_PRESETS, MODULE3_PRESETS, MODULE4_PRESETS } from "@/domain/presets";

function unwrap<T>(result: { ok: true; value: T } | { ok: false; error: string }): T {
  if (!result.ok) throw new Error(result.error);
  return result.value;
}

describe("textbook presets reproduce their published answers", () => {
  it("module 1: 30 × 2 Gy gives BED 72 and 100", () => {
    const { values, expected } = MODULE1_PRESETS[0];
    expect(expected!.matches(unwrap(calculateModule1(values)))).toBe(true);
  });

  it.each(MODULE2_PRESETS.map((preset) => [preset.label, preset] as const))("module 2: %s", (_, { values, expected }) => {
    const output = unwrap(
      calculateModule2({
        phases: values.phases,
        T: values.T,
        tumor: { alphaBeta: values.abTumor, K: values.K, Tk: values.Tk },
        normal: { alphaBeta: values.abNormal, K: values.KNormal, Tk: values.TkNormal },
      }),
    );
    expect(expected!.matches(output)).toBe(true);
  });

  it("module 3: breast hypofractionation gives about 3.2 Gy per fraction", () => {
    const { values, expected } = MODULE3_PRESETS[0];
    const output = unwrap(calculateModule3({ ...values, d2: 1, repopulation: null }));
    expect(expected!.matches(output)).toBe(true);
  });

  it("module 4: slide example gives 25 × 1.76 Gy", () => {
    const { values, expected } = MODULE4_PRESETS[0];
    expect(expected!.matches(unwrap(calculateModule4(values)))).toBe(true);
  });

  it("a preset check fails when the numbers drift", () => {
    const { expected } = MODULE4_PRESETS[0];
    expect(expected!.matches(unwrap(calculateModule4({ np: 30, dp: 1.8, ne: 6, de: 2, alphaBeta: 10 })))).toBe(false);
  });
});
