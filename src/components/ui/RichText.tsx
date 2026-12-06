import { Fragment } from "react";

// Renders "Gy_{10}" style markup with <sub>, so stored report text stays plain JSON.
export function RichText({ text }: { text: string }) {
  const parts = text.split(/_\{([^}]*)\}/);
  return (
    <>
      {parts.map((part, index) => (index % 2 === 1 ? <sub key={index}>{part}</sub> : <Fragment key={index}>{part}</Fragment>))}
    </>
  );
}
