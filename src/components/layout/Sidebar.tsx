import { Atom } from "lucide-react";
import type { ModuleEntry } from "@/modules/registry";
import { ThemeToggle } from "./ThemeToggle";

interface NavProps {
  modules: ModuleEntry[];
  activeId: string;
  onSelect: (id: string) => void;
}

function Brand() {
  return (
    <div className="flex items-center gap-3">
      <span className="grid size-10 place-items-center rounded-xl bg-gradient-to-br from-brand-400 to-teal-400 text-white shadow-lg shadow-brand-500/30">
        <Atom className="size-5" aria-hidden />
      </span>
      <div>
        <div className="text-[15px] font-semibold text-white">BED Lab</div>
        <div className="text-xs text-slate-400">Máy tính mô hình LQ</div>
      </div>
    </div>
  );
}

export function Sidebar({ modules, activeId, onSelect }: NavProps) {
  return (
    // Outer column paints the full page height; the inner aside stays pinned while scrolling.
    <div className="hidden border-r border-white/5 bg-[#0a1628] lg:block">
      <aside className="sticky top-0 flex h-screen flex-col px-4 py-6">
        <div className="flex items-center justify-between px-2">
          <Brand />
          <ThemeToggle />
        </div>

        <nav className="mt-10 space-y-1" aria-label="Chọn module">
          <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Module tính toán</p>
          {modules.map((module, index) => {
            const active = module.id === activeId;
            const Icon = module.icon;
            return (
              <button
                key={module.id}
                type="button"
                aria-current={active ? "page" : undefined}
                onClick={() => onSelect(module.id)}
                className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition ${
                  active ? "bg-white/10 text-white" : "text-slate-400 hover:bg-white/5 hover:text-slate-200"
                }`}
              >
                <span
                  className={`grid size-8 place-items-center rounded-lg transition ${
                    active ? "bg-brand-500 text-white shadow-md shadow-brand-500/40" : "bg-white/5 group-hover:bg-white/10"
                  }`}
                >
                  <Icon className="size-4" aria-hidden />
                </span>
                <span className="flex-1">
                  <span className="block text-[11px] text-slate-500">Module {index + 1}</span>
                  <span className="font-medium">{module.label}</span>
                </span>
              </button>
            );
          })}
        </nav>

        <div className="mt-auto rounded-2xl border border-white/10 bg-white/5 p-4 text-xs leading-relaxed text-slate-400">
          <p className="font-semibold text-slate-200">Mô hình tuyến tính – toàn phương</p>
          <p className="mt-1">Kết quả mang tính mô hình hóa, không thay thế đánh giá của bác sĩ xạ trị và chuyên gia vật lý y khoa.</p>
        </div>
      </aside>
    </div>
  );
}

export function MobileNav({ modules, activeId, onSelect }: NavProps) {
  return (
    <div className="sticky top-0 z-20 bg-[#0a1628] px-4 pt-4 pb-3 lg:hidden">
      <div className="flex items-center justify-between">
        <Brand />
        <ThemeToggle />
      </div>
      <nav className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1" aria-label="Chọn module (mobile)">
        {modules.map((module) => {
          const active = module.id === activeId;
          return (
            <button
              key={module.id}
              type="button"
              aria-current={active ? "page" : undefined}
              onClick={() => onSelect(module.id)}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-[13px] font-medium transition ${
                active ? "bg-brand-500 text-white" : "bg-white/5 text-slate-300 hover:bg-white/10"
              }`}
            >
              {module.label}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
