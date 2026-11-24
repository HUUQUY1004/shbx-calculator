import { BookOpen, ChevronDown } from "lucide-react";

const ITEMS = [
  {
    title: "Mô bướu",
    body: "Một số khối u xuất hiện tái sinh tăng tốc sau thời điểm khởi phát (kick-off time, Tₖ). Tₖ và hệ số K phụ thuộc loại u, không phải hằng số chung.",
  },
  {
    title: "Mô lành",
    body: "Mô đáp ứng muộn thường không được hiệu chỉnh tái sinh trong mô hình BED đơn giản; mô đáp ứng sớm (như niêm mạc miệng, da) vẫn có thể tái sinh và cần được xem xét riêng.",
  },
  {
    title: "Khoảng cách phân liều",
    body: "Nếu chiếu nhiều phân liều trong ngày, khoảng cách giữa các lần chiếu cần đủ dài để hạn chế tổn thương dưới gây chết chưa được sửa chữa hoàn toàn.",
  },
];

export function TheoryPanel() {
  return (
    <details className="group rounded-2xl border border-slate-200/80 bg-white dark:border-white/10 dark:bg-slate-900/60">
      <summary className="flex cursor-pointer list-none items-center gap-3 px-5 py-4 [&::-webkit-details-marker]:hidden">
        <span className="grid size-8 place-items-center rounded-lg bg-teal-50 text-teal-600 dark:bg-teal-400/10 dark:text-teal-300">
          <BookOpen className="size-4" aria-hidden />
        </span>
        <span className="flex-1">
          <span className="block text-sm font-semibold">Tổng quan phác đồ phân liều gia tốc</span>
          <span className="block text-xs text-slate-500 dark:text-slate-400">Nguyên lý, mô bướu, mô lành và khoảng cách phân liều</span>
        </span>
        <ChevronDown className="size-4 text-slate-400 transition group-open:rotate-180" aria-hidden />
      </summary>
      <div className="border-t border-slate-100 px-5 pt-4 pb-5 dark:border-white/5">
        <p className="text-[13px] leading-relaxed text-slate-600 dark:text-slate-300">
          <strong className="text-slate-900 dark:text-white">Nguyên lý cốt lõi:</strong> Rút ngắn tổng thời gian điều trị
          (overall treatment time, OTT), thường bằng cách tăng số lần chiếu trong một tuần hoặc tăng tần suất phân liều. Tùy phác
          đồ, tổng liều và liều mỗi phân liều có thể được giữ nguyên hoặc điều chỉnh; mục tiêu sinh học chính là hạn chế tác
          động bảo vệ của sự tái sinh tế bào ung thư trong quá trình xạ trị.
        </p>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {ITEMS.map((item) => (
            <div key={item.title} className="rounded-xl bg-slate-50 p-3.5 text-[13px] leading-relaxed dark:bg-white/5">
              <div className="mb-1 font-semibold text-brand-700 dark:text-brand-200">{item.title}</div>
              <p className="text-slate-600 dark:text-slate-300">{item.body}</p>
            </div>
          ))}
        </div>
      </div>
    </details>
  );
}
