import type { ComponentType } from "react";
import { Activity, ArrowLeftRight, Calculator, Wrench, type LucideIcon } from "lucide-react";
import { Module1Panel } from "./Module1Panel";
import { Module2Panel } from "./Module2Panel";
import { Module3Panel } from "./Module3Panel";
import { Module4Panel } from "./Module4Panel";

export interface ModuleEntry {
  id: string;
  label: string;
  title: string;
  description: string;
  icon: LucideIcon;
  Panel: ComponentType;
}

export const MODULES: ModuleEntry[] = [
  {
    id: "bed",
    label: "BED & EQD2",
    title: "BED & EQD2 không tính tái sinh",
    description: "So sánh liều sinh học hiệu dụng giữa mô bướu và mô lành cho cùng một phác đồ.",
    icon: Calculator,
    Panel: Module1Panel,
  },
  {
    id: "repopulation",
    label: "BED có tái sinh",
    title: "BED có hiệu chỉnh tái sinh",
    description: "Trừ phần BED mất đi do tái sinh tăng tốc sau thời điểm khởi phát Tₖ.",
    icon: Activity,
    Panel: Module2Panel,
  },
  {
    id: "conversion",
    label: "Chuyển đổi phác đồ",
    title: "Chuyển đổi phác đồ đẳng hiệu BED",
    description: "Tìm liều mỗi phân liều hoặc số phân liều mới giữ nguyên BED mục tiêu.",
    icon: ArrowLeftRight,
    Panel: Module3Panel,
  },
  {
    id: "correction",
    label: "Sửa sai phân liều",
    title: "Hiệu chỉnh khi đã phân liều sai",
    description: "Tính phần liều còn lại để tổng BED khớp với kế hoạch ban đầu.",
    icon: Wrench,
    Panel: Module4Panel,
  },
];
