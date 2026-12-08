import { describe, expect, it } from "vitest";
import {
  bedOfPhases,
  calcBED,
  calcEQD2,
  countOfPhases,
  doseOfPhases,
  elapsedAfterKickoff,
  overallTreatmentTime,
  repopulationLoss,
  scheduleDays,
} from "@/domain/lq-model";
import { firstError, validatePhases, validInteger, validPositive } from "@/domain/validation";

describe("lq-model", () => {
  it("computes BED and EQD2 for 35 × 2 Gy", () => {
    expect(calcBED(35, 2, 10)).toBeCloseTo(84);
    expect(calcEQD2(84, 10)).toBeCloseTo(70);
    expect(calcEQD2(calcBED(35, 2, 3), 3)).toBeCloseTo(70);
  });

  it("sums BED, dose and fraction count over several phases", () => {
    const phases = [{ n: 25, d: 2 }, { n: 5, d: 2 }];
    expect(bedOfPhases(phases, 10)).toBeCloseTo(72);
    expect(doseOfPhases(phases)).toBe(60);
    expect(countOfPhases(phases)).toBe(30);
  });

  it("only counts repopulation after the kick-off time", () => {
    expect(elapsedAfterKickoff(35, 21)).toBe(14);
    expect(elapsedAfterKickoff(14, 21)).toBe(0);
    expect(repopulationLoss(0.9, 35, 21)).toBeCloseTo(12.6);
  });

  it("lays fractions on weekdays and reports the last treatment day", () => {
    expect(overallTreatmentTime(30, 1, 5)).toBe(39);
    expect(overallTreatmentTime(70, 2, 5)).toBe(46);
    expect(scheduleDays(3, 2, 5)).toEqual([{ day: 0, fractions: 2 }, { day: 1, fractions: 1 }]);
    expect(overallTreatmentTime(0, 1, 5)).toBe(0);
  });
});

describe("validation", () => {
  it("rejects non-positive and non-finite values", () => {
    expect(validPositive(0, "d")).toBe("Nhập d là một số lớn hơn 0.");
    expect(validPositive(Number.NaN, "d")).not.toBe("");
    expect(validPositive(0, "K", true)).toBe("");
    expect(validPositive(-1, "K", true)).toBe("Nhập K là một số từ 0 trở lên.");
  });

  it("requires whole fraction counts", () => {
    expect(validInteger(2.5, "n")).toBe("Nhập n là số nguyên từ 1 trở lên.");
    expect(validInteger(0, "n")).not.toBe("");
    expect(validInteger(3, "n")).toBe("");
  });

  it("names the first invalid phase", () => {
    expect(validatePhases([{ n: 30, d: 2 }, { n: 1.5, d: 2 }])).toBe("Nhập số phân liều của pha 2 là số nguyên từ 1 trở lên.");
    expect(validatePhases([{ n: 30, d: 0 }])).toBe("Nhập liều của mỗi phân liều ở pha 1 lớn hơn 0.");
    expect(validatePhases([{ n: 30, d: 2 }])).toBe("");
  });

  it("returns the first non-empty message", () => {
    expect(firstError("", "b", "c")).toBe("b");
    expect(firstError("", "")).toBe("");
  });
});
