const REFERENCES = [
  {
    text: "Bài giảng Sinh học bức xạ, Chương 7: Thời gian, liều, phân liều trong xạ trị.",
    detail: "Slide 7–10, 15–16, 19, 21.",
  },
  { text: "TS. Nguyễn Thị Cẩm Thu. Sinh học bức xạ 2026, Chương 6 phần 1.", detail: "Slide 9, 21–27." },
  {
    text: "Hall EJ, Giaccia AJ. Radiobiology for the Radiologist, 8th ed. Lippincott Williams & Wilkins; 2018.",
    detail: "Chương 23, Bảng 23.4.",
  },
  {
    text: "Joiner MC, van der Kogel AJ (eds). Basic Clinical Radiobiology, 5th ed.",
    detail: "Chương 11: Modified fractionation, mục 11.4–11.5.",
  },
];

const MEMBERS = [
  "Đặng Diễm Quỳnh",
  "Nguyễn Phạm Mai Quỳnh",
  "Lê Khắc Tùng Sinh",
  "Thượng Tấn Thành",
  "Trương Ngọc Bích Thảo",
  "Dương Huỳnh Thông",
  "Trương Quang Thuận",
  "Hoàng Hải Anh",
];

export function RefsSection() {
  return (
    <section className="block" id="nguon">
      <div className="wrap">
        <h2>Nguồn tham khảo</h2>
        <div className="refs-grid">
          <ol className="refs">
            {REFERENCES.map((ref, index) => (
              <li key={ref.text} id={`ref-${index + 1}`}>
                {ref.text} <span>{ref.detail}</span>
              </li>
            ))}
          </ol>
          <div className="team">
            <h3>Nhóm 7 thực hiện</h3>
            <ul>
              {MEMBERS.map((member) => (
                <li key={member}>{member}</li>
              ))}
            </ul>
            <p>Seminar môn Sinh học bức xạ (MPH10106), lớp 24VYK1. Giảng viên: TS. Nguyễn Thị Cẩm Thu.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
