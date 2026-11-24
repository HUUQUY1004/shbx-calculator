# SHBX Calculator — Accelerated Fractionation & BED/EQD2

Công cụ web tính toán theo mô hình tuyến tính – toàn phương (LQ) cho xạ trị phân liều gia tốc:

| Module | Chức năng |
| --- | --- |
| 1 | BED & EQD2 cho mô bướu / mô lành (không tính tái sinh) |
| 2 | BED có hiệu chỉnh tái sinh (K, T<sub>trì hoãn</sub>) |
| 3 | Chuyển đổi phác đồ đẳng hiệu BED (tìm d₂ hoặc n₂, có/không tái sinh) |
| 4 | Tính liều hiệu chỉnh sau khi phân liều sai |

> Công cụ mang tính minh họa mô hình sinh học, không thay thế đánh giá của bác sĩ xạ trị và chuyên gia vật lý y khoa.

## Stack

Next.js (App Router, trang tĩnh) · React · TypeScript · Tailwind CSS v4 · Recharts · lucide-react · Vitest + Testing Library.

## Cấu trúc

```
src/
  domain/      # công thức thuần + validation, không phụ thuộc UI
  modules/     # panel UI cho từng module
  components/  # Dashboard, layout (sidebar, theme), ui (card, field, stat tile), charts
  hooks/       # useFormFields
  app/         # layout, page, globals.css
tests/
  domain/      # test công thức với số liệu chuẩn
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
