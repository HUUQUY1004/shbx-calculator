export type CalcResult<T> = { ok: true; value: T } | { ok: false; error: string };

export function success<T>(value: T): CalcResult<T> {
  return { ok: true, value };
}

export function failure<T>(error: string): CalcResult<T> {
  return { ok: false, error };
}

export function validPositive(value: number, label: string, allowZero = false): string {
  const invalid = allowZero ? value < 0 : value <= 0;
  if (!Number.isFinite(value) || invalid) {
    return `${label} phải là số hữu hạn và ${allowZero ? "không âm" : "lớn hơn 0"}.`;
  }
  return "";
}

export function validInteger(value: number, label: string, min = 1): string {
  if (!Number.isInteger(value) || value < min) return `${label} phải là số nguyên ≥ ${min}.`;
  return "";
}

// Returns the first non-empty validation message, mirroring a chain of `||` checks.
export function firstError(...messages: string[]): string {
  return messages.find((message) => message !== "") ?? "";
}
