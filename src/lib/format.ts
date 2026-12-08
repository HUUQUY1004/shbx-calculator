const LOCALE = "vi-VN";

// Fixed number of decimals with Vietnamese separators (1.234,56).
export function fmt(value: number, digits = 1): string {
  return Number(value).toLocaleString(LOCALE, { minimumFractionDigits: digits, maximumFractionDigits: digits });
}

// Echoes a user-entered value without padding zeros.
export function fmtN(value: number): string {
  return Number(value).toLocaleString(LOCALE, { maximumFractionDigits: 3 });
}

export function signed(value: number, digits = 2): string {
  return `${value >= 0 ? "+" : "−"}${fmt(Math.abs(value), digits)}`;
}

// BED unit with the α/β subscript, in RichText markup.
export function gyUnit(alphaBeta: number): string {
  return `Gy_{${fmtN(alphaBeta)}}`;
}

function toTex(text: string): string {
  return text.replace(/[.,]/g, (separator) => (separator === "." ? "\\," : "{,}"));
}

export function texNum(value: number, digits = 2): string {
  return toTex(fmt(value, digits));
}

export function texVal(value: number): string {
  return toTex(fmtN(value));
}

export function texSigned(value: number, digits = 2): string {
  return toTex(signed(value, digits));
}

export function parseNumber(raw: string): number {
  return raw.trim() === "" ? Number.NaN : Number(raw);
}
