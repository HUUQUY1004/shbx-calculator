import { afterEach, describe, expect, it } from "vitest";
import { fmt, fmtN, gyUnit, parseNumber, signed, texNum } from "@/lib/format";
import { createEntry, HISTORY_LIMIT, historyKey, parseEntries, readRaw, writeEntries } from "@/lib/history-store";

describe("format", () => {
  it("uses Vietnamese separators", () => {
    expect(fmt(1234.5, 2)).toBe("1.234,50");
    expect(fmtN(0.462)).toBe("0,462");
    expect(signed(-0.5)).toBe("−0,50");
    expect(gyUnit(10)).toBe("Gy_{10}");
  });

  it("escapes separators for TeX", () => {
    expect(texNum(1234.5, 2)).toBe("1\\,234{,}50");
  });

  it("treats an empty box as missing rather than zero", () => {
    expect(parseNumber("  ")).toBeNaN();
    expect(parseNumber("2.5")).toBe(2.5);
  });
});

describe("history store", () => {
  afterEach(() => localStorage.clear());

  const snapshot = { inputs: [{ label: "a", value: "1" }], results: [], steps: [] };

  it("persists entries per module and caps the list", () => {
    const key = historyKey(1);
    writeEntries(key, Array.from({ length: HISTORY_LIMIT + 5 }, (_, i) => createEntry(snapshot, i)));
    const saved = parseEntries(readRaw(key));
    expect(saved).toHaveLength(HISTORY_LIMIT);
    expect(saved[0].inputs).toEqual(snapshot.inputs);
    expect(readRaw(historyKey(2))).toBeNull();
  });

  it("ignores corrupted storage", () => {
    expect(parseEntries("{not json")).toEqual([]);
    expect(parseEntries('{"a":1}')).toEqual([]);
  });
});
