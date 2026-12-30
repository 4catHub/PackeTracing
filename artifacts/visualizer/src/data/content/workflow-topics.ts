// Supplemental discovery labels; preserve canonical category routes.
const groups = {
  "서비스·비즈니스": ["creator-support-payments","card-payment","android-local-first-finance","captcha","oauth-flow","jwt-vs-session"],
  "통신·프로토콜": ["discord-voice-chat","mcp-tool-call","messenger-file-transfer","google-dns","rest-vs-grpc","realtime-protocols","websocket-chat-security","https-handshake","proxy-vs-reverse-proxy","global-post-retrieval"],
  "DB·데이터 처리": ["search-indexing","db-replication-sharding","distributed-transactions-2pc-saga","message-queue-event-driven","event-driven-vs-polling","cdn-cache-invalidation","cap-theorem","db-indexing"],
  "인프라·배포": ["web-infrastructure-evolution","cicd","docker-before-after","k8s-before-after","api-gateway","load-balancing-consistent-hashing","monolith-vs-msa"],
  "런타임·AI·문서": ["runtime-language-benchmark","pdf-conversion","neural-machine-translation","decision-model","react-architecture","virtual-threads","framework-rendering"],
} as const;
export const workflowTopics = Object.keys(groups) as (keyof typeof groups)[];
export function workflowTopic(slug: string) {
  return workflowTopics.find(key => (groups[key] as readonly string[]).includes(slug));
}
