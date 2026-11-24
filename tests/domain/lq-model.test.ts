import { describe, expect, it } from "vitest";
import { calcBED, calcEQD2, elapsedAfterKickoff, repopulationLoss } from "@/domain/lq-model";
import { firstError, validInteger, validPositive } from "@/domain/validation";

describe("lq-model", () => {
  it("computes BED and EQD2 for 35 × 2 Gy", () => {
    expect(calcBED(35, 2, 10)).toBeCloseTo(84);
    expect(calcEQD2(84, 10)).toBeCloseTo(70);
    expect(calcEQD2(calcBED(35, 2, 3), 3)).toBeCloseTo(70);
  });

  it("only counts repopulation after the kick-off time", () => {
    expect(elapsedAfterKickoff(35, 21)).toBe(14);
    expect(elapsedAfterKickoff(14, 21)).toBe(0);
    expect(repopulationLoss(0.9, 35, 21)).toBeCloseTo(12.6);
  });
});

describe("validation", () => {
  it("rejects non-positive and non-finite values", () => {
    expect(validPositive(0, "d")).toContain("lớn hơn 0");
    expect(validPositive(Number.NaN, "d")).not.toBe("");
    expect(validPositive(0, "K", true)).toBe("");
    expect(validPositive(-1, "K", true)).toContain("không âm");
  });

  it("requires integers at or above the minimum", () => {
    expect(validInteger(2.5, "n")).toContain("số nguyên");
    expect(validInteger(0, "n")).not.toBe("");
    expect(validInteger(3, "n")).toBe("");
  });

  it("returns the first non-empty message", () => {
    expect(firstError("", "b", "c")).toBe("b");
    expect(firstError("", "")).toBe("");
  });
});
