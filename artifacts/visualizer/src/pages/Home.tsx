import ContentCatalog from "@/components/ContentCatalog";
import { contentCatalog } from "@/data/catalog";

export default function Home() {
  return (
    <div className="max-w-5xl mx-auto space-y-4 sm:space-y-6">
      <section className="space-y-1.5">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">PackeTracing</h1>
        <p className="text-sm sm:text-base leading-relaxed text-muted-foreground">네트워크, 보안, 알고리즘과 아키텍처의 동작을 {contentCatalog.length}개의 인터랙티브 시각화로 살펴보세요.</p>
      </section>
      <ContentCatalog />
    </div>
  );
}
