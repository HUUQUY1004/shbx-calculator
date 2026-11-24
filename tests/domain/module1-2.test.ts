import { describe, expect, it } from "vitest";
import { calculateModule1 } from "@/domain/module1-bed";
import { calculateModule2, Module2Input } from "@/domain/module2-repopulation";

describe("calculateModule1", () => {
  it("returns total dose, BED and EQD2 for tumor and normal tissue", () => {
    const result = calculateModule1({ n: 35, d: 2, abTumor: 10, abNormal: 3 });
    if (!result.ok) throw new Error(result.error);
    expect(result.value.totalDose).toBeCloseTo(70);
    expect(result.value.tumor.bed).toBeCloseTo(84);
    expect(result.value.tumor.eqd2).toBeCloseTo(70);
    expect(result.value.normal.bed).toBeCloseTo(116.667, 3);
  });

  it("rejects a fractional number of fractions", () => {
    const result = calculateModule1({ n: 3.5, d: 2, abTumor: 10, abNormal: 3 });
    expect(result).toEqual({ ok: false, error: "Số phân liều phải là số nguyên ≥ 1." });
  });
});

const baseModule2: Module2Input = {
  n: 35,
  d: 2,
  T: 35,
  tumor: { alphaBeta: 10, K: 0.9, Tk: 21 },
  normal: { alphaBeta: 3, K: 0, Tk: 0 },
};

describe("calculateModule2", () => {
  it("subtracts repopulation only after kick-off", () => {
    const result = calculateModule2(baseModule2);
    if (!result.ok) throw new Error(result.error);
    expect(result.value.tumor.grossBed).toBeCloseTo(84);
    expect(result.value.tumor.elapsedDays).toBe(14);
    expect(result.value.tumor.loss).toBeCloseTo(12.6);
    expect(result.value.tumor.effectiveBed).toBeCloseTo(71.4);
    expect(result.value.normal.loss).toBe(0);
  });

  it("rejects a negative effective BED", () => {
    const result = calculateModule2({ ...baseModule2, tumor: { alphaBeta: 10, K: 10, Tk: 0 } });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain("BED hiệu dụng đang âm");
  });

  it("rejects a negative K", () => {
    const result = calculateModule2({ ...baseModule2, normal: { alphaBeta: 3, K: -1, Tk: 0 } });
    expect(result).toEqual({ ok: false, error: "K mô lành phải là số hữu hạn và không âm." });
  });
});
