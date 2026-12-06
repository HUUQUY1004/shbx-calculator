import type { CSSProperties } from "react";

interface SegmentedProps<T extends string> {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
  style?: CSSProperties;
}

export function Segmented<T extends string>({ label, options, value, onChange, style }: SegmentedProps<T>) {
  return (
    <div className="seg" role="group" aria-label={label} style={style}>
      {options.map((option) => (
        <button key={option.value} type="button" aria-pressed={option.value === value} onClick={() => onChange(option.value)}>
          {option.label}
        </button>
      ))}
    </div>
  );
}
