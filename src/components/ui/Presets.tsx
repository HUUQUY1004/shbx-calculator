import type { Expectation } from "@/domain/presets";

interface PresetsProps {
  title: string;
  labels: string[];
  onPick: (index: number) => void;
}

export function Presets({ title, labels, onPick }: PresetsProps) {
  return (
    <div className="presets">
      <span>{title}</span>
      {labels.map((label, index) => (
        <button key={label} type="button" className="chip" onClick={() => onPick(index)}>
          {label}
        </button>
      ))}
    </div>
  );
}

interface AnswerCheckProps<Output> {
  expected: Expectation<Output> | null;
  output: Output | null;
}

// Confirms a loaded textbook example reproduces its published answer.
export function AnswerCheck<Output>({ expected, output }: AnswerCheckProps<Output>) {
  if (!expected) return null;
  const matched = output !== null && expected.matches(output);
  return (
    <div className={`check ${matched ? "ok" : "no"}`}>
      {matched
        ? `Khớp đáp án ${expected.source}: ${expected.text}.`
        : `Chưa khớp đáp án ${expected.source} (${expected.text}). Kiểm tra lại số liệu.`}
    </div>
  );
}
