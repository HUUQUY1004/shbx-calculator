import { RefsSection } from "@/components/layout/RefsSection";
import { TopBar } from "@/components/layout/TopBar";
import { ToolBench } from "@/components/ToolBench";

export default function Home() {
  return (
    <>
      <a className="skip" href="#cong-cu">
        Bỏ qua, tới công cụ tính
      </a>
      <TopBar />
      <main>
        <section className="hero">
          <div className="wrap">
            <h1>Công cụ tính liều</h1>
          </div>
        </section>
        <section className="block tools" id="cong-cu">
          <div className="wrap">
            <ToolBench />
          </div>
        </section>
        <RefsSection />
      </main>
    </>
  );
}
