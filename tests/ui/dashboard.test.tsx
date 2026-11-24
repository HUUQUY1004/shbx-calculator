import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { Dashboard } from "@/components/Dashboard";

afterEach(() => {
  cleanup();
  document.documentElement.setAttribute("data-theme", "light");
});

function setValue(id: string, value: string) {
  fireEvent.change(document.getElementById(id)!, { target: { value } });
}

function openModule(label: string) {
  const nav = screen.getByRole("navigation", { name: "Chọn module" });
  fireEvent.click(within(nav).getByRole("button", { name: new RegExp(label) }));
}

function panelText(id: string): string {
  return document.getElementById(`panel-${id}`)!.textContent ?? "";
}

describe("Dashboard navigation", () => {
  it("starts on module 1 and keeps inputs when switching modules", () => {
    render(<Dashboard />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("BED & EQD2 không tính tái sinh");
    setValue("m1_n", "30");
    openModule("BED có tái sinh");
    expect(document.getElementById("panel-bed")!.hidden).toBe(true);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("BED có hiệu chỉnh tái sinh");
    openModule("BED & EQD2");
    expect((document.getElementById("m1_n") as HTMLInputElement).value).toBe("30");
  });

  it("toggles the dark theme on the html element", () => {
    render(<Dashboard />);
    fireEvent.click(screen.getAllByRole("button", { name: "Chuyển sang giao diện tối" })[0]);
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
  });
});

describe("Module 1 live results", () => {
  it("shows BED and EQD2 without pressing a button", () => {
    render(<Dashboard />);
    const text = panelText("bed");
    expect(text).toContain("70.00");
    expect(text).toContain("84.00");
    expect(text).toContain("116.67");
  });

  it("updates as the user types and reports invalid input", () => {
    render(<Dashboard />);
    setValue("m1_n", "30");
    expect(panelText("bed")).toContain("60.00");
    setValue("m1_n", "2.5");
    const panel = within(document.getElementById("panel-bed")!);
    expect(panel.getByRole("alert").textContent).toBe("Số phân liều phải là số nguyên ≥ 1.");
    expect(panelText("bed")).not.toContain("BED mô bướu");
  });
});

describe("Module 2 live results", () => {
  it("subtracts repopulation after kick-off", () => {
    render(<Dashboard />);
    openModule("BED có tái sinh");
    setValue("m2_K_tumor", "0.9");
    setValue("m2_T_delay", "21");
    expect(panelText("repopulation")).toContain("71.40");
    expect(panelText("repopulation")).toContain("14.00");
    expect(panelText("repopulation")).toContain("tái sinh −12.60 Gy");
  });

  it("says no repopulation was subtracted instead of showing −0.00", () => {
    render(<Dashboard />);
    expect(panelText("repopulation")).toContain("Không trừ tái sinh");
    expect(panelText("repopulation")).not.toContain("−0.00");
  });
});

describe("Page layout", () => {
  it("shows the formula in every module and keeps theory below the calculators", () => {
    render(<Dashboard />);
    for (const id of ["bed", "repopulation", "conversion", "correction"]) {
      expect(panelText(id)).toContain("Công thức");
    }
    const theory = screen.getByText("Tổng quan phác đồ phân liều gia tốc");
    const lastPanel = document.getElementById("panel-correction")!;
    expect(lastPanel.compareDocumentPosition(theory) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});

describe("Module 3 live results", () => {
  it("finds d2 for the default n2", () => {
    render(<Dashboard />);
    openModule("Chuyển đổi phác đồ");
    expect(screen.getByTestId("new-plan").textContent).toBe("40 fx × 1.782 Gy");
  });

  it("solves n2 with repopulation and suggests rounding", () => {
    render(<Dashboard />);
    openModule("Chuyển đổi phác đồ");
    expect(document.getElementById("m3_T1")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Có tính tái sinh" }));
    fireEvent.click(screen.getByRole("button", { name: "Biết d₂ → tìm n₂" }));
    expect(document.getElementById("m3_T1")).not.toBeNull();
    expect(screen.getByTestId("new-plan").textContent).toBe("45.26 fx × 1.6 Gy");
    expect(panelText("conversion")).toContain("có hiệu chỉnh tái sinh");
    expect(panelText("conversion")).toContain("làm tròn gần nhất thành 45");
  });
});

describe("Module 4 live results", () => {
  it("computes the corrected dose per fraction", () => {
    render(<Dashboard />);
    openModule("Sửa sai phân liều");
    expect(panelText("correction")).toContain("1.755");
    expect(panelText("correction")).toContain("25.08");
  });

  it("rejects a planned total that does not match n × d", () => {
    render(<Dashboard />);
    openModule("Sửa sai phân liều");
    setValue("m4_Dp_custom", "50");
    const panel = within(document.getElementById("panel-correction")!);
    expect(panel.getByRole("alert").textContent).toContain("không khớp");
  });
});
