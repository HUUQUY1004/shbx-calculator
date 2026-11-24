import { describe, expect, it } from "vitest";
import { calcBED } from "@/domain/lq-model";
import { calculateModule3, Module3Input } from "@/domain/module3-conversion";
import { calculateModule4, Module4Input } from "@/domain/module4-correction";

const baseModule3: Module3Input = {
  n1: 35,
  d1: 2,
  alphaBeta: 10,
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

  it("finds n2 for a given d2 and suggests the nearest integer", () => {
    const result = calculateModule3({ ...baseModule3, mode: "find_n2" });
    if (!result.ok) throw new Error(result.error);
    expect(result.value.n2).toBeCloseTo(45.259, 3);
    expect(result.value.rounding?.nearestFractions).toBe(45);
    expect(result.value.rounding?.bedDifference).toBeCloseTo(-0.48);
  });

  it("accounts for repopulation on both schedules", () => {
    const repopulation = { T1: 47, T2: 28, K: 0.9, Tk: 21 };
    const result = calculateModule3({ ...baseModule3, mode: "find_n2", repopulation });
    if (!result.ok) throw new Error(result.error);
    expect(result.value.targetBed).toBeCloseTo(60.6);
    expect(result.value.n2).toBeCloseTo(66.9 / 1.856, 4);
  });

  it("rejects a non-positive target BED", () => {
    const repopulation = { T1: 200, T2: 28, K: 1, Tk: 0 };
    const result = calculateModule3({ ...baseModule3, repopulation });
    expect(result.ok).toBe(false);
  });
});

const baseModule4: Module4Input = {
  np: 30,
  dp: 1.8,
  DpOverride: null,
  ne: 5,
  de: 2,
  DeOverride: null,
  alphaBeta: 10,
};

describe("calculateModule4", () => {
  it("balances BED for the remaining dose", () => {
    const result = calculateModule4(baseModule4);
    if (!result.ok) throw new Error(result.error);
    const { Dp, De, Dc, dc, ncExact } = result.value;
    expect(Dc).toBeCloseTo(44);
    expect(dc).toBeCloseTo(1.754545, 5);
    expect(ncExact).toBeCloseTo(25.078, 3);
    const planned = Dp * (1 + 1.8 / 10);
    const delivered = De * (1 + 2 / 10) + Dc * (1 + dc / 10);
    expect(delivered).toBeCloseTo(planned);
  });

  it("rejects an overridden total that does not match n × d", () => {
    const result = calculateModule4({ ...baseModule4, DpOverride: 50 });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain("không khớp");
  });

  it("rejects when the erroneous dose exceeds the planned dose", () => {
    const result = calculateModule4({ ...baseModule4, ne: 30, de: 2 });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toContain("Dₑ < Dₚ");
  });
});
