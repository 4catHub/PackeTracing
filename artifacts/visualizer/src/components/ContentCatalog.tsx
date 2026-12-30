import { Link, useLocation, useSearch } from "wouter";
import { ArrowRight, Bookmark, Search, History, X } from "lucide-react";
import { contentCatalog } from "@/data/catalog";
import type { Category } from "@/data/content/content-types";
import { CATEGORIES, CONTENT_CATEGORIES, contentPath } from "@/data/content/categories";
import { getLearningIntroduction } from "@/data/content/learning-introductions";
import { workflowTopic, workflowTopics } from "@/data/content/workflow-topics";
import { searchCatalog } from "@/lib/catalog";
import { useLibraryPreferences } from "@/hooks/use-library-preferences";

export default function ContentCatalog({ category }: { category?: Category }) {
  const [path, navigate] = useLocation();
  const queryString = useSearch();
  const params = new URLSearchParams(queryString);
  const query = params.get("q") ?? "";
  const filter = category ?? (CATEGORIES.find(key => key === params.get("category")) ?? "all");
  const view = params.get("view") ?? "all";
  const topic = params.get("topic") ?? "all";
  const { favorites, recent, toggleFavorite } = useLibraryPreferences();
  function change(values: Record<string, string>) {
    const updated = new URLSearchParams(queryString);
    for (const [key, value] of Object.entries(values)) {
      if (!value || value === "all") updated.delete(key);
      else updated.set(key, value);
    }
    navigate(path + (updated.size ? "?" + updated.toString() : ""), { replace: true, state: window.history.state });
  }
  const matching = searchCatalog(contentCatalog, query, filter).filter(item => filter !== "workflow" || topic === "all" || workflowTopic(item.slug) === topic);
  const items = view === "favorites" ? matching.filter(item => favorites.includes(item.slug))
    : view === "recent" ? matching.filter(item => recent.includes(item.slug)).sort((a,b) => recent.indexOf(a.slug) - recent.indexOf(b.slug))
    : matching;
  function rememberScroll() {
    window.history.replaceState({ ...window.history.state, catalogScroll: window.scrollY }, "");
  }

  return (
    <section aria-label="콘텐츠 목록" className="space-y-4">
      <div className="space-y-2">
        <div className="relative max-w-lg">
          <Search size={18} aria-hidden className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input type="search" aria-label="콘텐츠 검색" placeholder="기술명, 한글·영문 키워드 검색" value={query}
            onChange={e => change({ q: e.target.value })} className="w-full min-h-11 pl-10 pr-10 bg-card border border-card-border rounded-lg text-sm" data-testid="input-search"/>
          {query && <button type="button" onClick={() => change({ q: "" })} aria-label="검색어 지우기" className="absolute right-1 top-1/2 -translate-y-1/2 p-2 rounded-md hover:bg-muted"><X size={16}/></button>}
        </div>
        {!category && <div role="group" aria-label="카테고리 필터" className="flex flex-wrap gap-1.5">
          {(["all", ...CATEGORIES] as const).map(key => <button key={key} type="button" aria-pressed={filter === key}
            onClick={() => change({ category: key, topic: "all" })} data-testid={`filter-${key}`}
            className="rounded-lg border border-border bg-card px-2.5 py-2 text-xs sm:text-sm aria-pressed:bg-primary aria-pressed:text-primary-foreground aria-pressed:border-primary">
            {key === "all" ? "전체" : CONTENT_CATEGORIES[key].label}
          </button>)}
        </div>}
        {filter === "workflow" && <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="네트워크 세부 주제">
          {(["all", ...workflowTopics]).map(key => <button key={key} type="button" onClick={() => change({ topic: key })} aria-pressed={topic === key} className="rounded-md border border-border px-2 py-2 text-xs text-muted-foreground aria-pressed:bg-muted aria-pressed:text-foreground">{key === "all" ? "모든 주제" : key}</button>)}
        </div>}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p role="status" className="text-xs sm:text-sm text-muted-foreground">검색 결과 <strong className="text-foreground">{items.length}</strong>개</p>
          <div role="group" aria-label="조회 기록" className="flex gap-1.5">
            {[["all","전체"],["favorites","즐겨찾기"],["recent","최근 본 글"]].map(([id,label]) => <button key={id} type="button" onClick={() => change({ view: id })} aria-pressed={view === id}
              className="inline-flex items-center gap-1 rounded-md px-2 py-2 text-xs text-muted-foreground aria-pressed:bg-muted aria-pressed:text-foreground">
              {id === "favorites" && <Bookmark size={13}/>} {id === "recent" && <History size={13}/>} {label}
            </button>)}
          </div>
        </div>
      </div>
      <div data-side-ad-anchor className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-5">
        {items.map(item => {
          const meta = CONTENT_CATEGORIES[item.category];
          const Icon = meta.icon;
          const saved = favorites.includes(item.slug);
          return <article key={item.slug} className="relative rounded-xl border border-card-border bg-card hover:border-primary/40">
            <Link onClick={rememberScroll} href={contentPath(item.category,item.slug)} data-testid={`card-${item.slug}`} className="group block h-full p-4 sm:p-5 space-y-2.5 rounded-xl">
              <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-semibold ${meta.badge}`}><Icon size={14} aria-hidden/>{meta.label}</span> {item.category === "workflow" && <span className="text-xs text-muted-foreground">{workflowTopic(item.slug)}</span>}
              <h2 className="font-semibold text-foreground pr-6 leading-snug group-hover:text-primary">{item.title}</h2>
              <p className="text-sm text-muted-foreground leading-relaxed line-clamp-2">{getLearningIntroduction(item.slug)}</p>
              <div className="flex flex-wrap gap-1.5 pr-5">{item.tags.slice(0,4).map(tag => <span key={tag} className="rounded bg-muted px-2 py-0.5 text-xs text-muted-foreground">{tag}</span>)}</div>
              <ArrowRight size={15} className="absolute right-4 bottom-4 text-muted-foreground" aria-hidden/>
            </Link>
            <button type="button" aria-label={`${item.title} 즐겨찾기`} aria-pressed={saved} onClick={() => toggleFavorite(item.slug)}
              className="absolute top-2 right-2 rounded-lg p-2.5 text-muted-foreground hover:bg-muted aria-pressed:text-primary"><Bookmark size={18} fill={saved ? "currentColor" : "none"}/></button>
          </article>;
        })}
        {items.length === 0 && <div className="col-span-full rounded-xl border border-dashed border-border py-12 px-4 text-center text-sm text-muted-foreground">
          {view === "favorites" ? "즐겨찾기에 해당하는 글이 없습니다." : view === "recent" ? "최근 조회한 글이 없습니다." : "검색 결과가 없습니다. 다른 키워드나 카테고리로 검색해 보세요."}
          <button type="button" className="block mx-auto mt-3 text-primary font-semibold underline" onClick={() => change({ q: "", category: "", view: "", topic: "" })}>검색 및 필터 초기화</button>
        </div>}
      </div>
    </section>
  );
}
