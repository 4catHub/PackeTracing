import { ContentItem } from "../content-types";

export const virtualThreadsContent: ContentItem = {
  slug: "virtual-threads",
  category: "workflow",
  title: "Java Virtual Threads",
  subtitle: "Java 21 경량 가상 스레드의 동작 원리, I/O 동시성과 버전별 제약",
  tags: [
    "Java",
    "VirtualThreads",
    "Concurrency",
    "JVM"
  ],
  description: `Java 21 LTS(Project Loom)에서 공식 도입된 가상 스레드(Virtual Threads)는 I/O 대기가 많은 서버에서 높은 동시성을 지원하는 경량 JVM 관리 스레드 기술입니다.

### 1. 플랫폼 스레드의 한계 (Thread-per-Request의 병목)
전통적인 요청당 스레드 모델은 Java 플랫폼 스레드를 운영체제(OS) 스레드에 1:1로 매핑합니다.
- **메모리 오버헤드:** 스레드별 네이티브 스택과 OS 자원이 필요하며, 스택 크기와 환경에 따라 대량 생성 시 메모리 또는 스레드 수 제한에 도달할 수 있습니다.
- **블로킹 I/O 대기 낭비:** DB 쿼리나 외부 REST API 호출 시 응답이 도착할 때까지 해당 OS 스레드가 대기하므로 요청 처리에 사용할 스레드 수가 제한됩니다.

### 2. 가상 스레드의 핵심 동작 메커니즘 (Mount & Unmount)
적은 수의 OS 캐리어 스레드(Carrier Thread) 위에서 다수의 가상 스레드를 스케줄링하며, 필요한 캐리어 스레드 수는 작업과 환경에 따라 달라집니다.
- **대기 시 언마운트 (Unmount):** 가상 스레드가 지원되는 블로킹 I/O에서 대기하면 실행 상태를 보존한 채 캐리어 스레드에서 언마운트될 수 있습니다.
- **캐리어 스레드 재사용:** 캐리어 스레드는 실행 가능한 다른 가상 스레드를 처리할 수 있습니다. CPU 사용률이나 처리량 향상이 보장되는 것은 아닙니다.
- **작업 재개 (Remount):** I/O 작업이 완료되면 이벤트 알림을 받아 가용한 캐리어 스레드에서 중단 지점부터 실행을 이어갑니다.

### 3. 가상 스레드 도입 시 주의사항 및 안티패턴
- **스레드 핀닝 (Thread Pinning):** Java 21에서는 \`synchronized\` 블록 안의 블로킹 작업이 캐리어를 고정할 수 있습니다. Java 24(JEP 491)는 모니터로 인한 대부분의 핀닝을 제거했지만 네이티브 코드 등 일부 상황의 고정 가능성은 남습니다.
- **CPU-Bound 작업 비적합:** 비디오 인코딩, 대규모 연산 등 CPU 중심 작업에서는 처리량 향상을 기대하기 어렵고, 병렬성은 사용 가능한 CPU와 작업 특성에 의해 제한됩니다.
- **스레드 풀링 금지:** 가상 스레드는 상대적으로 저렴한 작업 단위이므로 풀링(\`ThreadPool\`)하지 말고 요청마다 새로 생성(\`Executors.newVirtualThreadPerTaskExecutor()\`)해야 합니다.`,
  keyTakeaways: ["CPU 바운드와 I/O 바운드 작업을 구분하고, 스레드 고정(pinning) 등의 제약도 확인합니다."],
  steps: [
    "[1단계: 요청 도착 및 스레드 할당] 웹 서버로 사용자 요청이 들어오면 작업을 처리할 스레드가 1개씩 할당됩니다.",
    "[2단계: DB 및 외부 API 작업 호출] 데이터베이스 조회나 외부 네트워크 요청 등 시간이 걸리는 일(I/O 작업)을 시작합니다.",
    "[3단계: 스레드 대기 상태 차이] 플랫폼 스레드는 응답을 기다리는 동안 점유되지만, 가상 스레드는 지원되는 대기 작업에서 언마운트되어 캐리어를 다른 가상 스레드에 양보합니다.",
    "[4단계: 응답 완료 및 작업 재개] DB 응답이 돌아오면 가상 스레드는 실행 가능한 캐리어에서 중단 지점부터 작업을 재개하고 응답을 반환합니다."
  ],
  examples: [
    "I/O 대기가 많은 대규모 동시 요청 처리 서버",
    "외부 서드파티 HTTP API 및 DB Blocking I/O를 대량 호출하는 마이크로서비스",
    "기존 Blocking Spring MVC 코드를 코드 수정 최소화로 리팩토링하는 백엔드 시스템"
  ],
  related: [
    { slug: "rest-vs-grpc", category: "workflow", relation: "API 호출 시 가상 스레드 기반 동시성 적용" },
    { slug: "realtime-protocols", category: "workflow", relation: "웹소켓/SSE 연결 관리에 가상 스레드 활용" },
    { slug: "api-gateway", category: "workflow", relation: "API Gateway의 라우팅 처리 동시성 모델 비교" }
  ]
};
