import { useState } from "react";
import { parseNumber } from "@/lib/format";

// Keeps raw input strings so users can type freely; parsing happens at calculation time.
export function useFormFields<K extends string>(defaults: Record<K, string>) {
  const [fields, setFields] = useState(defaults);

  const setField = (key: K) => (value: string) => setFields((current) => ({ ...current, [key]: value }));
  const setMany = (values: Partial<Record<K, string>>) => setFields((current) => ({ ...current, ...values }));
  const numberOf = (key: K) => parseNumber(fields[key]);

  return { fields, setField, setMany, numberOf };
}
