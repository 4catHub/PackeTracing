import { useEffect, useRef, useState, type ReactNode } from "react";
import { Maximize2, Minimize2, ArrowLeft, ArrowRight } from "lucide-react";

/** Preserve the diagram's relationships while providing a readable, keyboard-scrollable canvas on narrow screens. */
export default function ReadableDiagram({ children, minWidth, label = "시각화 도식" }: { children: ReactNode; minWidth: number; label?: string }) {
  const host = useRef<HTMLDivElement>(null);
  const scroll = useRef<HTMLDivElement>(null);
  const [narrow, setNarrow] = useState(false);
  const [fit, setFit] = useState(false);
  useEffect(() => {
    const element = host.current;
    if (!element) return;
    const update = () => setNarrow(window.innerWidth < 768 && element.clientWidth < minWidth);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, [minWidth]);
  return <div ref={host} data-reading-size={narrow && !fit} className="readable-diagram w-full min-w-0 max-w-full">
    {narrow && <div className="flex flex-wrap items-center gap-2 pb-2 px-1 text-xs text-muted-foreground">
      <span className="w-full sm:w-auto sm:mr-auto">{fit ? "전체 구조" : "읽기 크기 · 좌우로 이동"}</span>
      <button type="button" onClick={() => { setFit(!fit); if (scroll.current) scroll.current.scrollLeft = 0; }}
        className="inline-flex items-center gap-1 rounded-md border border-border px-2 py-2 text-foreground hover:bg-muted">
        {fit ? <Maximize2 size={14}/> : <Minimize2 size={14}/>} {fit ? "읽기 크기" : "전체 보기"}
      </button>
      {!fit && <><button type="button" aria-label="도식 왼쪽으로 이동" className="rounded-md border border-border p-2" onClick={() => scroll.current?.scrollBy({ left: -240, behavior: "auto" })}><ArrowLeft size={14}/></button>
      <button type="button" aria-label="도식 오른쪽으로 이동" className="rounded-md border border-border p-2" onClick={() => scroll.current?.scrollBy({ left: 240, behavior: "auto" })}><ArrowRight size={14}/></button></>}
    </div>}
    <div ref={scroll} tabIndex={narrow && !fit ? 0 : undefined} role="region" aria-label={label} className="w-full min-w-0 max-w-full overflow-x-auto rounded-lg">
      <div className="readable-diagram-inner" style={narrow && !fit ? { minWidth } : undefined}>{children}</div>
    </div>
  </div>;
}
