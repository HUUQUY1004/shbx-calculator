import Image from "next/image";

export function TopBar() {
  return (
    <header className="topbar">
      <div className="wrap">
        <a className="brand" href="#" aria-label="Về đầu trang">
          <Image src="/logo-hcmus.png" width={59} height={48} alt="Logo Trường Đại học Khoa học Tự nhiên, ĐHQG-HCM" priority />
          <Image
            src="/logo-khoa.png"
            width={52}
            height={48}
            alt="Logo Bộ môn Vật lý Hạt nhân – Kỹ thuật Hạt nhân – Vật lý Y khoa"
            priority
          />
          <span className="brand-text">
            <b>TRƯỜNG ĐẠI HỌC KHOA HỌC TỰ NHIÊN, ĐHQG-HCM</b>
            <span>Bộ môn Vật lý Hạt nhân – Kỹ thuật Hạt nhân – Vật lý Y khoa</span>
          </span>
        </a>
        <nav className="topnav" aria-label="Mục lục">
          <a href="#cong-cu">Công cụ tính</a>
          <a href="#nguon">Nguồn</a>
        </nav>
      </div>
    </header>
  );
}
