import { useEffect, useRef } from "react";

const origins = new Map<string, HTMLElement>();
function jump(target: HTMLElement | null | undefined) {
  if (!target) return;
  target.focus({ preventScroll: true });
  target.scrollIntoView({ block: "center" });
}
export function ArchitectureSelection({ inspectorId, name, role }: { inspectorId: string; name: string; role: string }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    function remember(event: Event) {
      const node = (event.target as Element | null)?.closest<HTMLElement>(`button[aria-controls="${inspectorId}"][aria-pressed]`);
      if (node) origins.set(inspectorId, node);
    }
    document.addEventListener("click", remember);
    document.addEventListener("focusin", remember);
    return () => { document.removeEventListener("click", remember); document.removeEventListener("focusin", remember); origins.delete(inspectorId); };
  }, [inspectorId]);
  return <div ref={root} className="sticky top-[5.5rem] z-10 flex flex-wrap items-center gap-2 rounded-lg border border-border bg-card p-3 shadow-sm sm:static">
    <div className="min-w-0 flex-1" aria-live="polite">
      <p className="text-sm font-semibold">{name}</p>
      <p className="text-sm text-muted-foreground break-keep">{role}</p>
    </div>
    <button type="button" className="shrink-0 rounded-md border border-border px-3 py-2 text-sm font-medium hover:bg-muted" onClick={() => jump(document.getElementById(inspectorId))}>상세 보기</button>
  </div>;
}
export function ArchitectureBack({ inspectorId }: { inspectorId: string }) {
  return <button type="button" className="rounded-md border border-border px-3 py-2 text-sm hover:bg-muted" onClick={() => {
    const previous = origins.get(inspectorId);
    jump(previous?.isConnected ? previous : document.querySelector<HTMLElement>(`button[aria-controls="${inspectorId}"][aria-pressed="true"]`));
  }}>선택한 구성요소로 돌아가기</button>;
}
