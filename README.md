# SHBX Calculator — Accelerated Fractionation & BED/EQD2

Công cụ web tính toán theo mô hình tuyến tính – toàn phương (LQ) cho xạ trị phân liều gia tốc:

| Module | Chức năng |
| --- | --- |
| 1 | BED & EQD2 cho mô bướu / mô lành, nhiều pha |
| 2 | BED có hiệu chỉnh tái sinh (K, T<sub>trì hoãn</sub>) |
| 3 | Chuyển đổi phác đồ đẳng hiệu BED (tìm d₂ hoặc n₂, có/không tái sinh) |
| 4 | Sửa phân liều sai: liều + số phân liều còn lại, % lệch BED |

> Công cụ mang tính minh họa mô hình sinh học, không thay thế đánh giá của bác sĩ xạ trị và chuyên gia vật lý y khoa.

## Stack

Next.js (App Router, trang tĩnh) · React · TypeScript · KaTeX · CSS thuần · Vitest + Testing Library.

Module 1–2 nhập được nhiều pha. Mỗi module có ví dụ đối chiếu đáp án sách/slide và lịch sử kết quả lưu trong trình duyệt (localStorage) kèm phép tính chi tiết.

## Cấu trúc

```
src/
  domain/      # công thức thuần, validation, bộ ví dụ + đáp án; không phụ thuộc UI
  reports/     # dòng kết quả và các bước tính (TeX) cho lịch sử
  modules/     # panel UI cho từng module + registry tab
  components/  # ToolBench (tab), ToolPanel, PhaseEditor, HistorySection, biểu đồ, layout, ui
  hooks/       # useFormFields, useHistory
  lib/         # định dạng số kiểu Việt Nam, KaTeX macro, kho lịch sử
  app/         # layout, page, globals.css
tests/
  domain/      # test công thức với số liệu chuẩn
  lib/         # định dạng số, kho lịch sử
  ui/          # test tương tác người dùng
```

## Chạy local

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # chạy toàn bộ test
npm run lint
npm run build
```

## Deploy lên Vercel

1. Push repo lên GitHub.
2. Trên Vercel: **Add New → Project → Import** repo này. Framework được nhận diện tự động là Next.js, không cần biến môi trường.
3. Bấm **Deploy**. Mỗi lần push lên nhánh chính sẽ tự deploy production; các nhánh khác có preview URL riêng.

Hoặc dùng CLI: `npx vercel` (preview) và `npx vercel --prod` (production).
