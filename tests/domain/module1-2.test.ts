import { describe, expect, it } from "vitest";
import { calculateModule1 } from "@/domain/module1-bed";
import { calculateModule2, effectiveBedOn, Module2Input } from "@/domain/module2-repopulation";

describe("calculateModule1", () => {
  it("returns total dose, BED and EQD2 for tumor and normal tissue", () => {
    const result = calculateModule1({ phases: [{ n: 35, d: 2 }], abTumor: 10, abNormal: 3 });
    if (!result.ok) throw new Error(result.error);
    expect(result.value.totalDose).toBeCloseTo(70);
    expect(result.value.fractionCount).toBe(35);
    expect(result.value.tumor.bed).toBeCloseTo(84);
    expect(result.value.tumor.eqd2).toBeCloseTo(70);
    expect(result.value.normal.bed).toBeCloseTo(116.667, 3);
  });

  it("adds a boost phase to the main course", () => {
    const result = calculateModule1({ phases: [{ n: 25, d: 2 }, { n: 4, d: 2.5 }], abTumor: 10, abNormal: 3 });
    if (!result.ok) throw new Error(result.error);
    expect(result.value.totalDose).toBeCloseTo(60);
    expect(result.value.tumor.bed).toBeCloseTo(60 + 12.5);
  });

  it("rejects a fractional number of fractions", () => {
    const result = calculateModule1({ phases: [{ n: 3.5, d: 2 }], abTumor: 10, abNormal: 3 });
    expect(result).toEqual({ ok: false, error: "Nhập số phân liều của pha 1 là số nguyên từ 1 trở lên." });
  });
});

const baseModule2: Module2Input = {
  phases: [{ n: 35, d: 2 }],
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
    expect(result).toEqual({ ok: false, error: "Kết quả ra số âm, không có ý nghĩa. Kiểm tra lại K, thời gian xạ và T trì hoãn." });
  });

  it("rejects a negative normal-tissue K", () => {
    const result = calculateModule2({ ...baseModule2, normal: { alphaBeta: 3, K: -1, Tk: 0 } });
    expect(result).toEqual({ ok: false, error: "Nhập hệ số hiệu chỉnh mô lành là một số từ 0 trở lên." });
  });
});

describe("effectiveBedOn", () => {
  it("stays flat before kick-off, then drops by K per day, never below zero", () => {
    expect(effectiveBedOn(21, 84, 0.9, 21)).toBeCloseTo(84);
    expect(effectiveBedOn(31, 84, 0.9, 21)).toBeCloseTo(75);
    expect(effectiveBedOn(500, 84, 0.9, 21)).toBe(0);
  });
});
