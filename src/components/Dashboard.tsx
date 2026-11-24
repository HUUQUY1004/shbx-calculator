"use client";

import { useState } from "react";
import { MODULES } from "@/modules/registry";
import { MobileNav, Sidebar } from "./layout/Sidebar";
import { TheoryPanel } from "./layout/TheoryPanel";

export function Dashboard() {
  const [activeId, setActiveId] = useState(MODULES[0].id);
  const activeIndex = MODULES.findIndex((module) => module.id === activeId);
  const active = MODULES[activeIndex];

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[272px_minmax(0,1fr)]">
      <Sidebar modules={MODULES} activeId={activeId} onSelect={setActiveId} />
      <MobileNav modules={MODULES} activeId={activeId} onSelect={setActiveId} />

      <main className="mx-auto w-full max-w-[1400px] px-4 py-6 sm:px-6 lg:px-10 lg:py-8">
        <header className="mb-8">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-brand-600 dark:bg-brand-500/15 dark:text-brand-200">
            Module {activeIndex + 1}
          </span>
          <h1 className="mt-3 text-2xl font-semibold tracking-tight sm:text-[28px]">{active.title}</h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-500 dark:text-slate-400">{active.description}</p>
        </header>

        {/* Every panel stays mounted so inputs survive module switches. */}
        {MODULES.map(({ id, title, Panel }) => (
          <section key={id} id={`panel-${id}`} hidden={id !== activeId} aria-label={title}>
            <Panel />
          </section>
        ))}

        {/* Background reading sits below the calculator so inputs and results lead the page. */}
        <div className="mt-8">
          <TheoryPanel />
        </div>

        <footer className="mt-8 border-t border-slate-200 pt-5 text-xs text-slate-400 dark:border-white/10">
          BED Lab · Công cụ minh họa mô hình LQ, không phải chỉ định điều trị.
        </footer>
      </main>
    </div>
  );
}
