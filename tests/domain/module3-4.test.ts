import { describe, expect, it } from "vitest";
import { calcBED } from "@/domain/lq-model";
import { calculateModule3, Module3Input } from "@/domain/module3-conversion";
import { calculateModule4, Module4Input } from "@/domain/module4-correction";

const baseModule3: Module3Input = {
  n1: 35,
  d1: 2,
  alphaBeta: 10,
  abNormal: 3,
  mode: "find_d2",
  n2: 40,
  d2: 1.6,
  repopulation: null,
};

describe("calculateModule3", () => {
  it("finds d2 that keeps BED equal for a given n2", () => {
    const result = calculateModule3(baseModule3);
    if (!result.ok) throw new Error(result.error);
    expect(result.value.targetBed).toBeCloseTo(84);
    expect(result.value.d2).toBeCloseTo(1.78233, 4);
    expect(calcBED(40, result.value.d2, 10)).toBeCloseTo(84);
    expect(result.value.rounding).toBeNull();
  });

  it("finds n2 for a given d2 and compares rounding down and up", () => {
    const result = calculateModule3({ ...baseModule3, mode: "find_n2" });
    if (!result.ok) throw new Error(result.error);
    expect(result.value.n2).toBeCloseTo(45.259, 3);
    expect(result.value.rounding?.lower).toEqual({ fractions: 45, bedDifference: expect.closeTo(-0.48, 2) });
    expect(result.value.rounding?.upper.fractions).toBe(46);
    expect(result.value.rounding?.upper.bedDifference).toBeGreaterThan(0);
  });

  it("uses the entered late-tissue α/β for the toxicity comparison", () => {
    const result = calculateModule3({ ...baseModule3, abNormal: 2 });
    if (!result.ok) throw new Error(result.error);
    expect(result.value.lateBed1).toBeCloseTo(140);
    expect(result.value.lateChange).toBeCloseTo(result.value.lateBed2 - 140);
  });

  it("accounts for repopulation on both schedules", () => {
    const repopulation = { T1: 47, T2: 28, K: 0.9, Tk: 21 };
    const result = calculateModule3({ ...baseModule3, mode: "find_n2", repopulation });
    if (!result.ok) throw new Error(result.error);
    expect(result.value.targetBed).toBeCloseTo(60.6);
    expect(result.value.requiredBed2).toBeCloseTo(66.9);
    expect(result.value.n2).toBeCloseTo(66.9 / 1.856, 4);
  });

  it("rejects a non-positive target BED", () => {
    const repopulation = { T1: 200, T2: 28, K: 1, Tk: 0 };
    const result = calculateModule3({ ...baseModule3, repopulation });
    expect(result.ok).toBe(false);
  });
});

const baseModule4: Module4Input = { np: 30, dp: 1.8, ne: 5, de: 2, alphaBeta: 10 };

describe("calculateModule4", () => {
  it("balances BED for the remaining dose and rounds to whole fractions", () => {
    const result = calculateModule4(baseModule4);
    if (!result.ok) throw new Error(result.error);
    const { Dp, Dc, dc, ncExact, nRounded, dRounded, plannedBed, actualBed, deviationPct } = result.value;
    expect(Dp).toBeCloseTo(54);
    expect(Dc).toBeCloseTo(44);
    expect(dc).toBeCloseTo(1.754545, 5);
    expect(ncExact).toBeCloseTo(25.078, 3);
    expect(nRounded).toBe(25);
    expect(dRounded).toBeCloseTo(1.76);
    expect(plannedBed).toBeCloseTo(63.72);
    expect(actualBed).toBeCloseTo(12 + 44 * 1.176);
    expect(deviationPct).toBeCloseTo(((actualBed - plannedBed) / plannedBed) * 100);
  });

  it("rejects as many erroneous fractions as planned ones", () => {
    const result = calculateModule4({ ...baseModule4, ne: 30 });
    expect(result).toEqual({ ok: false, error: "Số phân liều chiếu sai phải ít hơn số phân liều theo kế hoạch." });
  });

  it("rejects when the erroneous dose reaches the planned dose", () => {
    const result = calculateModule4({ ...baseModule4, ne: 5, de: 11 });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain("Cần hội chẩn ngay");
  });
});
