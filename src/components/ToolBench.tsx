"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { TOOLS } from "@/modules/registry";
import { Tex } from "./ui/Tex";

const ARROW_STEP: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

function nextIndex(key: string, current: number): number | null {
  if (key in ARROW_STEP) return (current + ARROW_STEP[key] + TOOLS.length) % TOOLS.length;
  if (key === "Home") return 0;
  if (key === "End") return TOOLS.length - 1;
  return null;
}

export function ToolBench() {
  const [active, setActive] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKeyDown = (event: KeyboardEvent, index: number) => {
    const target = nextIndex(event.key, index);
    if (target === null) return;
    event.preventDefault();
    setActive(target);
    tabRefs.current[target]?.focus();
  };

  return (
    <div className="bench">
      <div className="tabs" role="tablist" aria-label="Chọn công cụ">
        {TOOLS.map((tool, index) => (
          <button
            key={tool.title}
            ref={(element) => {
              tabRefs.current[index] = element;
            }}
            className="tab"
            role="tab"
            id={`tab-${index + 1}`}
            aria-controls={`mod-${index + 1}`}
            aria-selected={index === active}
            tabIndex={index === active ? 0 : -1}
            onClick={() => setActive(index)}
            onKeyDown={(event) => onKeyDown(event, index)}
          >
            <span className="tab-top">
              <span className="num">Module {index + 1}</span>
              <span className="sym m" aria-hidden="true">
                <Tex tex={tool.symbol} />
              </span>
            </span>
            <span className="t">{tool.title}</span>
            <span className="d">{tool.description}</span>
          </button>
        ))}
      </div>
      {/* Every panel stays mounted so inputs survive tab switches. */}
      {TOOLS.map(({ title, Panel }, index) => (
        <Panel key={title} hidden={index !== active} />
      ))}
    </div>
  );
}
