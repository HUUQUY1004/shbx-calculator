import type { Phase } from "./lq-model";

export type CalcResult<T> = { ok: true; value: T } | { ok: false; error: string };

export function success<T>(value: T): CalcResult<T> {
  return { ok: true, value };
}

export function failure<T>(error: string): CalcResult<T> {
  return { ok: false, error };
}

export function isPositive(value: number, allowZero = false): boolean {
  return Number.isFinite(value) && (allowZero ? value >= 0 : value > 0);
}

export function isFractionCount(value: number): boolean {
  return Number.isInteger(value) && value >= 1;
}

export function validPositive(value: number, label: string, allowZero = false): string {
  if (isPositive(value, allowZero)) return "";
  return `Nhập ${label} là một số ${allowZero ? "từ 0 trở lên" : "lớn hơn 0"}.`;
}

export function validInteger(value: number, label: string): string {
  return isFractionCount(value) ? "" : `Nhập ${label} là số nguyên từ 1 trở lên.`;
}

export function validatePhases(phases: Phase[]): string {
  for (const [index, phase] of phases.entries()) {
    if (!isFractionCount(phase.n)) return `Nhập số phân liều của pha ${index + 1} là số nguyên từ 1 trở lên.`;
    if (!isPositive(phase.d)) return `Nhập liều của mỗi phân liều ở pha ${index + 1} lớn hơn 0.`;
  }
  return "";
}

// Returns the first non-empty validation message, mirroring a chain of `||` checks.
export function firstError(...messages: string[]): string {
  return messages.find((message) => message !== "") ?? "";
}
