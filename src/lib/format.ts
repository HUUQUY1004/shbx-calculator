export function fixed(value: number, digits = 2): string {
  return value.toFixed(digits);
}

export function signed(value: number, digits = 2): string {
  return `${value >= 0 ? "+" : ""}${value.toFixed(digits)}`;
}
