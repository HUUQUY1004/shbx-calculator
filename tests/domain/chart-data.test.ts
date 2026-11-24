import { describe, expect, it } from "vitest";
import { bedTimeline, Module2Input } from "@/domain/module2-repopulation";
import { calculateModule4 } from "@/domain/module4-correction";

const input: Module2Input = {
  n: 35,
  d: 2,
  T: 35,
  tumor: { alphaBeta: 10, K: 0.9, Tk: 21 },
  normal: { alphaBeta: 3, K: 0, Tk: 0 },
};

describe("bedTimeline", () => {
  it("stays flat before kick-off and drops by K per day after it", () => {
    const points = bedTimeline(input, 40);
    expect(points[0]).toEqual({ day: 0, tumor: 84, normal: expect.closeTo(116.667, 3) });
    expect(points.find((point) => point.day === 21)!.tumor).toBeCloseTo(84);
    expect(points.find((point) => point.day === 31)!.tumor).toBeCloseTo(75);
    expect(points.at(-1)!.day).toBe(40);
  });

  it("never drops below zero and keeps at most ~60 points", () => {
    const points = bedTimeline({ ...input, tumor: { alphaBeta: 10, K: 5, Tk: 0 } }, 600);
    expect(points.length).toBeLessThanOrEqual(61);
    expect(Math.min(...points.map((point) => point.tumor))).toBe(0);
  });
});

describe("calculateModule4 BED breakdown", () => {
  it("splits the planned BED into erroneous and correction parts", () => {
    const result = calculateModule4({ np: 30, dp: 1.8, DpOverride: null, ne: 5, de: 2, DeOverride: null, alphaBeta: 10 });
    if (!result.ok) throw new Error(result.error);
    const { plannedBed, erroneousBed, correctionBed } = result.value;
    expect(plannedBed).toBeCloseTo(63.72);
    expect(erroneousBed).toBeCloseTo(12);
    expect(erroneousBed + correctionBed).toBeCloseTo(plannedBed);
  });
});
