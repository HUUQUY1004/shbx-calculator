"use client";

import { useEffect, useState } from "react";
import { useHistory } from "@/hooks/useHistory";
import type { HistoryEntry, Snapshot } from "@/lib/report";
import { ReportList } from "./ui/Readout";
import { Tex } from "./ui/Tex";

const MESSAGE_MS = 2600;

interface HistorySectionProps {
  moduleId: number;
  snapshot: Snapshot | null;
}

export function HistorySection({ moduleId, snapshot }: HistorySectionProps) {
  const { entries, save, remove, clear } = useHistory(moduleId);
  const [message, setMessage] = useState("");

  // Status text fades out on its own after a short while.
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(""), MESSAGE_MS);
    return () => clearTimeout(timer);
  }, [message]);

  const onSave = () => {
    if (!snapshot) return;
    save(snapshot);
    setMessage("Đã lưu vào lịch sử");
  };
  const onClear = () => {
    if (!entries.length || !window.confirm("Xóa toàn bộ lịch sử kết quả của module này?")) return;
    clear();
    setMessage("Đã xóa lịch sử");
  };

  return (
    <section className="history" aria-label={`Lịch sử kết quả, module ${moduleId}`}>
      <div className="history-head">
        <h3>
          Lịch sử kết quả <span className="count">{entries.length ? `(${entries.length})` : ""}</span>
        </h3>
        <div className="history-actions">
          <span className="history-msg" role="status" aria-live="polite">
            {message}
          </span>
          <button type="button" className="btn" disabled={!snapshot} onClick={onSave}>
            Lưu kết quả hiện tại
          </button>
          <button type="button" className="btn ghost" disabled={!entries.length} onClick={onClear}>
            Xóa lịch sử
          </button>
        </div>
      </div>
      <ol className="history-list">
        {entries.length ? (
          entries.map((entry, index) => (
            <HistoryItem key={entry.id} entry={entry} number={entries.length - index} onRemove={() => remove(entry.id)} />
          ))
        ) : (
          <li className="history-empty">
            Chưa có kết quả nào. Nhập số liệu, rồi bấm “Lưu kết quả hiện tại” để lưu lại phép tính.
          </li>
        )}
      </ol>
    </section>
  );
}

const DATE_FORMAT: Intl.DateTimeFormatOptions = { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" };

function HistoryItem({ entry, number, onRemove }: { entry: HistoryEntry; number: number; onRemove: () => void }) {
  return (
    <li className="hist-item">
      <div className="hist-top">
        <span className="hist-no">Lần lưu {number}</span>
        <span className="when">{new Date(entry.savedAt).toLocaleString("vi-VN", DATE_FORMAT)}</span>
        <button type="button" className="del" aria-label={`Xóa lần lưu ${number} khỏi lịch sử`} onClick={onRemove}>
          Xóa
        </button>
      </div>
      <div className="hist-cols">
        <div className="hist-col">
          <h4>Số liệu đã nhập</h4>
          <ReportList rows={entry.inputs} />
        </div>
        <div className="hist-col res">
          <h4>Kết quả</h4>
          <ReportList rows={entry.results} />
        </div>
      </div>
      {entry.steps.length > 0 && (
        <details className="hist-calc" open>
          <summary>Phép tính chi tiết</summary>
          <div className="hist-steps">
            {entry.steps.map((step) => (
              <div key={step.title} className="hist-step">
                <h5>{step.title}</h5>
                <Tex display tex={step.tex} className="tex" />
              </div>
            ))}
          </div>
        </details>
      )}
    </li>
  );
}
