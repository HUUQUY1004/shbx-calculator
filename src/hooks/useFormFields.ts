import { useState } from "react";

// Keeps raw input strings so users can type freely; parsing happens at calculation time.
export function useFormFields<K extends string>(defaults: Record<K, string>) {
  const [fields, setFields] = useState(defaults);

  const setField = (key: K) => (value: string) => setFields((current) => ({ ...current, [key]: value }));
  const numberOf = (key: K) => Number(fields[key]);

  return { fields, setField, numberOf };
}
