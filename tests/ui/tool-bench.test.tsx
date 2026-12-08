import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { ToolBench } from "@/components/ToolBench";

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.restoreAllMocks();
});

function setValue(id: string, value: string) {
  fireEvent.change(document.getElementById(id)!, { target: { value } });
}

function openTool(name: RegExp) {
  fireEvent.click(screen.getByRole("tab", { name }));
}

function panel(moduleId: number) {
  return document.getElementById(`mod-${moduleId}`)!;
}

function panelText(moduleId: number): string {
  return panel(moduleId).textContent ?? "";
}

describe("Tool tabs", () => {
  it("starts on module 1 and keeps inputs when switching tools", () => {
    render(<ToolBench />);
    expect(screen.getByRole("tab", { name: /Tính BED/ }).getAttribute("aria-selected")).toBe("true");
    setValue("m1-n0", "30");
    openTool(/Đổi phác đồ/);
    expect(panel(1).hidden).toBe(true);
    expect(panel(3).hidden).toBe(false);
    openTool(/Tính BED/);
    expect((document.getElementById("m1-n0") as HTMLInputElement).value).toBe("30");
  });

  it("moves between tabs with the arrow keys", () => {
    render(<ToolBench />);
    fireEvent.keyDown(screen.getByRole("tab", { name: /Tính BED/ }), { key: "ArrowLeft" });
    expect(screen.getByRole("tab", { name: /Sửa phân liều sai/ }).getAttribute("aria-selected")).toBe("true");
    expect(panel(4).hidden).toBe(false);
  });
});

describe("Module 1", () => {
  it("shows BED and EQD2 live and reports invalid input", () => {
    render(<ToolBench />);
    expect(panelText(1)).toContain("84,00");
    expect(panelText(1)).toContain("116,67");
    setValue("m1-n0", "2.5");
    expect(within(panel(1)).getByText("Nhập số phân liều của pha 1 là số nguyên từ 1 trở lên.")).toBeTruthy();
    expect(document.getElementById("m1-n0")!.getAttribute("aria-invalid")).toBe("true");
  });

  it("adds and removes a phase", () => {
    render(<ToolBench />);
    fireEvent.click(within(panel(1)).getByRole("button", { name: "Thêm pha" }));
    expect(document.activeElement?.id).toBe("m1-n1");
    expect(panelText(1)).toContain("Xạ tổng cộng 88,0 Gy trong 47 phân liều");
    fireEvent.click(within(panel(1)).getByRole("button", { name: "Xóa pha 2" }));
    expect(document.getElementById("m1-n1")).toBeNull();
  });

  it("confirms the textbook answer and drops the check after a manual edit", () => {
    render(<ToolBench />);
    fireEvent.click(within(panel(1)).getByRole("button", { name: "30 phân liều × 2 Gy" }));
    expect(panelText(1)).toContain("Khớp đáp án ví dụ của cô Thu");
    setValue("m1-abT", "9");
    expect(panelText(1)).not.toContain("đáp án");
  });
});

describe("Module 2", () => {
  it("matches Hall's conventional example and fills T from the weekly schedule", () => {
    render(<ToolBench />);
    openTool(/tái sinh nhanh/);
    fireEvent.click(within(panel(2)).getByRole("button", { name: "30 × 2 Gy, 39 ngày" }));
    expect(panelText(2)).toContain("Khớp đáp án sách Hall, Bảng 23.4: 63,7 Gy");
    expect(panel(2).querySelector("svg")).not.toBeNull();
    setValue("m2-perweek", "6");
    fireEvent.click(within(panel(2)).getByRole("button", { name: "Tính số ngày" }));
    expect((document.getElementById("m2-T") as HTMLInputElement).value).toBe("33");
    expect(panelText(2)).not.toContain("đáp án");
  });
});

describe("Module 3", () => {
  it("shows repopulation fields only when that case is selected", () => {
    render(<ToolBench />);
    openTool(/Đổi phác đồ/);
    expect(document.getElementById("m3-T1")).toBeNull();
    fireEvent.click(within(panel(3)).getByRole("button", { name: "Có tính đến tái sinh" }));
    expect(document.getElementById("m3-T1")).not.toBeNull();
    fireEvent.click(within(panel(3)).getByRole("button", { name: "Biết liều, tìm số phân liều" }));
    expect(panelText(3)).toContain("Số phân liều phải là số nguyên");
  });

  it("solves the breast example", () => {
    render(<ToolBench />);
    openTool(/Đổi phác đồ/);
    fireEvent.click(within(panel(3)).getByRole("button", { name: /Ung thư vú/ }));
    expect(panelText(3)).toContain("13 phân liều × 3,20 Gy");
    expect(panelText(3)).toContain("Khớp đáp án câu 4");
  });
});

describe("Module 4", () => {
  it("auto-fills totals and proposes whole fractions", () => {
    render(<ToolBench />);
    openTool(/Sửa phân liều sai/);
    expect((document.getElementById("m4-Dp") as HTMLInputElement).value).toBe("54");
    expect((document.getElementById("m4-De") as HTMLInputElement).value).toBe("10");
    expect(panelText(4)).toContain("25 phân liều × 1,76 Gy");
    expect(panel(4).querySelectorAll(".strip i")).toHaveLength(30 + 5 + 25);
  });

  it("refuses when every planned fraction was wrong", () => {
    render(<ToolBench />);
    openTool(/Sửa phân liều sai/);
    setValue("m4-ne", "30");
    expect(within(panel(4)).getByText("Số phân liều chiếu sai phải ít hơn số phân liều theo kế hoạch.")).toBeTruthy();
    expect(within(panel(4)).getByRole("button", { name: "Lưu kết quả hiện tại" })).toHaveProperty("disabled", true);
  });
});

describe("Result history", () => {
  it("saves, shows steps, deletes one entry and clears all", () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    render(<ToolBench />);
    const history = within(panel(1));
    expect(history.getByText(/Chưa có kết quả nào/)).toBeTruthy();

    fireEvent.click(history.getByRole("button", { name: "Lưu kết quả hiện tại" }));
    fireEvent.click(history.getByRole("button", { name: "Lưu kết quả hiện tại" }));
    expect(history.getByText("(2)")).toBeTruthy();
    expect(history.getByText("Đã lưu vào lịch sử")).toBeTruthy();
    expect(history.getAllByText("Phép tính chi tiết")).toHaveLength(2);
    expect(localStorage.getItem("xttt-nhom7-lich-su-m1")).toContain("BED mô bướu");

    fireEvent.click(history.getByRole("button", { name: "Xóa lần lưu 2 khỏi lịch sử" }));
    expect(history.getByText("(1)")).toBeTruthy();

    fireEvent.click(history.getByRole("button", { name: "Xóa lịch sử" }));
    expect(history.getByText(/Chưa có kết quả nào/)).toBeTruthy();
    expect(within(panel(2)).getByRole("button", { name: "Xóa lịch sử", hidden: true })).toHaveProperty("disabled", true);
  });
});
