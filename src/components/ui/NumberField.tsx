import type { ReactNode } from "react";

interface NumberFieldProps {
  id: string;
  label: ReactNode;
  value: string;
  onChange?: (value: string) => void;
  invalid?: boolean;
  integer?: boolean;
  min?: number;
  readOnly?: boolean;
  className?: string;
}

export function NumberField({ id, label, value, onChange, invalid, integer, min, readOnly, className }: NumberFieldProps) {
  return (
    <div className={className ?? "field"}>
      <label htmlFor={id}>{label}</label>
      <NumberInput id={id} value={value} onChange={onChange} invalid={invalid} integer={integer} min={min} readOnly={readOnly} />
    </div>
  );
}

type NumberInputProps = Omit<NumberFieldProps, "label" | "className"> & { ariaLabel?: string };

export function NumberInput({ id, value, onChange, invalid, integer, min, readOnly, ariaLabel }: NumberInputProps) {
  return (
    <input
      type="number"
      id={id}
      value={value}
      step={integer ? 1 : "any"}
      min={min}
      inputMode={integer ? "numeric" : "decimal"}
      aria-invalid={invalid ? true : undefined}
      aria-label={ariaLabel}
      readOnly={readOnly}
      tabIndex={readOnly ? -1 : undefined}
      onChange={(event) => onChange?.(event.target.value)}
    />
  );
}
