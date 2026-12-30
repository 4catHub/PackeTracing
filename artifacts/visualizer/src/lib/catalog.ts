import { workflowTopic } from "@/data/content/workflow-topics";
import type { ContentItem, Category } from "@/data/content";
import { getLearningIntroduction } from "@/data/content/learning-introductions";

const aliasGroups = [
  ["websocket", "웹소켓"], ["docker", "도커"], ["redis", "레디스"], ["kafka", "카프카"],
  ["virtualthreads", "가상스레드", "loom"], ["indexing", "index", "인덱스", "인덱싱"],
  ["database", "db", "데이터베이스"], ["oauth", "oauth2", "로그인"], ["jwt", "토큰"],
  ["bubblesort", "버블정렬"], ["quick sort", "퀵정렬"],
  ["bfs", "너비우선탐색"], ["dfs", "깊이우선탐색"], ["kubernetes", "k8s", "쿠버네티스"],
  ["cache", "캐시"], ["grpc", "지알피씨"], ["proxy", "프록시"], ["thread", "스레드"],
  ["sort", "정렬"], ["b+tree", "비플러스트리"], ["mcp", "modelcontextprotocol"],
  ["ci/cd", "cicd", "지속적통합", "지속적배포"], ["loadbalancer", "로드밸런서", "로드밸런싱"],
  ["sse", "server-sent events", "서버전송이벤트"], ["cdn", "콘텐츠전송네트워크"],
];
export const normalize = (value: string) => value.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}+]/gu, "");
const groups = aliasGroups.map(group => group.map(normalize));

const extras: Record<string, string[]> = {
  "db-indexing": ["DB 인덱스", "데이터베이스 인덱스"], "b-plus-tree": ["B+Tree", "인덱스"],
  "bubble-sort": ["Bubble Sort"], "virtual-threads": ["가상 스레드"], "oauth-flow": ["로그인 처리"],
  "realtime-protocols": ["웹소켓", "서버 전송 이벤트"], "jwt-vs-session": ["토큰 인증"],
};
function variants(term: string) {
  return groups.find(group => group.includes(term)) ?? [term];
}

export function searchCatalog<T extends Pick<ContentItem, "category" | "slug" | "title" | "subtitle" | "tags">>(items: T[], query: string, category: Category | "all" = "all") {
  const whole = normalize(query);
  const terms = query.trim().split(/\s+/).map(normalize).filter(Boolean);
  return items.flatMap((item, index) => {
    if (category !== "all" && category !== item.category) return [];
    if (!whole) return [{ item, score: 0, index }];
    const title = normalize(item.title);
    const fields = [item.title, item.subtitle, item.slug, ...item.tags, ...(extras[item.slug] ?? []), getLearningIntroduction(item.slug), workflowTopic(item.slug) ?? ""].map(normalize);
    const test = (term: string) => variants(term).some(v => fields.some(f => f.includes(v)));
    const direct = test(whole);
    if (!direct && !terms.every(test)) return [];
    const score = title === whole ? 100 : title.includes(whole) ? 80 : variants(whole).some(v => title.includes(v)) ? 60 : direct ? 30 : 10;
    return [{ item, score, index }];
  }).sort((a, b) => b.score - a.score || a.index - b.index).map(row => row.item);
}
