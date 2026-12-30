import type { WorkflowVisualizationSpec } from "./workflow-visualization";

export const scales = ["S", "M", "L", "XL"] as const;
export type Scale = (typeof scales)[number];
export const languageIds = [
  "python",
  "c",
  "cpp",
  "java",
  "rust",
  "javascript",
  "typescript",
  "php",
  "go",
  "kotlin",
] as const;
export type LanguageId = (typeof languageIds)[number];
export type BenchmarkMetric = "runtime" | "implementation";

type Example = { api: string; text: string };
type Language = {
  label: string;
  accent: string;
  model: string;
  version: string;
  examples: Record<Scale, Example | null>;
};

export const languages: Record<LanguageId, Language> = {
  python: {
    label: "Python",
    accent: "#3676A7",
    model: "CPython 런타임",
    version: "3.12.16",
    examples: {
      S: {
        api: "int() · //",
        text: "정수로 변환하고 나눗셈으로 할인액을 내림한다.",
      },
      M: {
        api: "dict · sorted()",
        text: "사전에 수량과 매출을 누적한 뒤 SKU 순서로 저장한다.",
      },
      L: {
        api: "ThreadingHTTPServer · Lock",
        text: "연결을 스레드에서 처리하고 재고 읽기와 갱신을 잠금으로 묶는다.",
      },
      XL: {
        api: "os.replace()",
        text: "임시 상태 파일을 만든 뒤 기존 작업 파일을 교체한다.",
      },
    },
  },
  c: {
    label: "C",
    accent: "#8194CA",
    model: "네이티브 · C17",
    version: "GCC 14.2.0",
    examples: {
      S: {
        api: "number() · long long",
        text: "문자열을 숫자 단위로 읽으며 정수로 견적을 계산한다.",
      },
      M: {
        api: "qsort()",
        text: "SKU별로 정렬한 배열에서 붙어 있는 항목을 합산한다.",
      },
      L: null,
      XL: {
        api: "fopen() · rename()",
        text: "새 상태를 스트림에 쓴 뒤 닫고 작업 파일의 이름을 교체한다.",
      },
    },
  },
  cpp: {
    label: "C++",
    accent: "#1458A1",
    model: "네이티브 · C++17",
    version: "G++ 14.2.0",
    examples: {
      S: {
        api: "std::from_chars()",
        text: "입력의 숫자 범위를 확인하고 정수 산술로 견적을 계산한다.",
      },
      M: {
        api: "std::map",
        text: "정렬 순서를 유지하는 맵을 SKU별 집계에 사용한다.",
      },
      L: null,
      XL: {
        api: "std::filesystem::rename()",
        text: "임시 상태 파일을 원래 작업 경로로 이동한다.",
      },
    },
  },
  java: {
    label: "Java",
    accent: "#DD6A50",
    model: "JVM · JDK",
    version: "OpenJDK 21.0.13.1",
    examples: {
      S: {
        api: "Long.parseLong()",
        text: "입력을 long으로 바꿔 할인과 배송비를 계산한다.",
      },
      M: {
        api: "TreeMap",
        text: "SKU를 정렬하는 맵에 수량과 매출을 누적한다.",
      },
      L: {
        api: "HttpServer · synchronized",
        text: "JDK HTTP 서버가 요청을 받고 동기화된 메서드가 재고를 보호한다.",
      },
      XL: {
        api: "Files.move() · ATOMIC_MOVE",
        text: "같은 파일시스템에서 임시 파일을 작업 파일로 원자적으로 이동한다.",
      },
    },
  },
  rust: {
    label: "Rust",
    accent: "#E28543",
    model: "네이티브 · 소유권",
    version: "rustc 1.101.0",
    examples: {
      S: {
        api: "parse() · Option<u64>",
        text: "유효한 숫자는 Some으로 넘기고 잘못된 입력은 None으로 처리한다.",
      },
      M: {
        api: "BTreeMap",
        text: "키가 정렬된 트리 맵에 SKU별 수량과 매출을 저장한다.",
      },
      L: {
        api: "TcpListener · Arc<Mutex<_>>",
        text: "TCP에서 HTTP 요청과 응답을 직접 처리하고 스레드 사이의 재고 맵을 잠근다.",
      },
      XL: {
        api: "Result · fs::rename()",
        text: "임시 파일 쓰기와 이름 교체 결과를 확인해 상태 갱신을 결정한다.",
      },
    },
  },
  javascript: {
    label: "JavaScript",
    accent: "#D6A622",
    model: "Node.js · 이벤트 루프",
    version: "24.24.0",
    examples: {
      S: {
        api: "Number() · Math.floor()",
        text: "문자열을 Number로 바꾸고 할인액을 정수로 내림한다.",
      },
      M: {
        api: "Map · BigInt",
        text: "Map에 SKU별 정수 합계를 누적하고 정렬된 순서로 출력한다.",
      },
      L: {
        api: "node:http · Map",
        text: "HTTP 콜백 안에서 재고 확인과 갱신을 동기적으로 마친다.",
      },
      XL: {
        api: "node:fs · renameSync()",
        text: "동기 파일 연산으로 임시 파일을 준비하고 작업 상태를 교체한다.",
      },
    },
  },
  typescript: {
    label: "TypeScript",
    accent: "#518BE0",
    model: "Node.js · 타입 표기",
    version: "24.24.0",
    examples: {
      S: {
        api: "number · Math.floor()",
        text: "단가와 할인액에 숫자 타입을 명시한다. Node.js는 타입 표기를 제거하고 실행한다.",
      },
      M: {
        api: "Map<string, Total>",
        text: "SKU 키와 수량·매출의 형태를 선언해 집계 구조를 나타낸다.",
      },
      L: {
        api: "node:http · Result",
        text: "응답 상태와 데이터 형태에 타입을 지정하고 Node.js HTTP 서버를 사용한다.",
      },
      XL: {
        api: "Job · renameSync()",
        text: "작업 상태의 형태를 코드에 명시하고 Node.js의 동기 파일 연산을 사용한다.",
      },
    },
  },
  php: {
    label: "PHP",
    accent: "#9B83CE",
    model: "PHP CLI · 스트림",
    version: "8.4.29",
    examples: {
      S: {
        api: "preg_match() · intdiv()",
        text: "입력 형식을 검사하고 정수 나눗셈으로 할인액을 구한다.",
      },
      M: {
        api: "배열 · ksort()",
        text: "연관 배열로 누적한 집계 결과를 SKU 키 순서로 정렬한다.",
      },
      L: {
        api: "stream_socket_server()",
        text: "연결을 순차 처리하며 같은 프로세스의 배열에 재고를 보관한다.",
      },
      XL: {
        api: "tempnam() · rename()",
        text: "임시 파일에 새 상태를 기록하고 작업 파일로 교체한다.",
      },
    },
  },
  go: {
    label: "Go",
    accent: "#2EB7CB",
    model: "네이티브 · 고루틴",
    version: "1.27.5",
    examples: {
      S: {
        api: "strconv.ParseInt()",
        text: "입력 형식을 확인한 뒤 int64를 사용해 견적을 계산한다.",
      },
      M: {
        api: "map · slices.Sort()",
        text: "맵에 누적한 뒤 키 목록을 정렬해 보고서를 만든다.",
      },
      L: {
        api: "net/http · sync.Mutex",
        text: "내장 HTTP 핸들러가 요청을 받고 뮤텍스로 재고를 보호한다.",
      },
      XL: {
        api: "os.CreateTemp() · os.Rename()",
        text: "임시 파일을 닫은 다음 이름을 바꿔 새 상태를 공개한다.",
      },
    },
  },
  kotlin: {
    label: "Kotlin",
    accent: "#A165E3",
    model: "JVM · Kotlin",
    version: "2.2.21 · JDK 21",
    examples: {
      S: {
        api: "toLongOrNull()",
        text: "숫자 변환 실패를 null로 처리하고 정수 계산을 이어간다.",
      },
      M: {
        api: "sortedMapOf() · data class",
        text: "수량과 매출을 값으로 묶어 정렬된 SKU 맵에 누적한다.",
      },
      L: {
        api: "HttpServer · @Synchronized",
        text: "Java와 같은 JDK 서버를 호출하고 재고 확인과 차감을 동기화한다.",
      },
      XL: {
        api: "data class · ATOMIC_MOVE",
        text: "다음 상태를 값으로 만들고 JDK 파일 API로 작업 파일을 교체한다.",
      },
    },
  },
};

type Measurement = readonly [
  implementation: number,
  runtime: number,
  samples: number,
];
// Imported from the version 1 benchmark archive (measurements.tsv and runtime.tsv).
export const measurements: Record<
  Scale,
  Record<LanguageId, Measurement | null>
> = {
  S: {
    python: [8.53, 28.516, 21],
    c: [10.955, 0.84, 21],
    cpp: [10.262, 1.538, 21],
    java: [9.956, 70.391, 21],
    rust: [11.89, 1.082, 21],
    javascript: [9.269, 56.03, 21],
    typescript: [15.967, 89.499, 21],
    php: [9.47, 9.626, 21],
    go: [10.701, 2.252, 21],
    kotlin: [14.145, 62.455, 21],
  },
  M: {
    python: [16.341, 180.654, 9],
    c: [26.948, 17.914, 9],
    cpp: [18.624, 17.821, 9],
    java: [16.377, 709.88, 9],
    rust: [22.168, 14.937, 9],
    javascript: [13.431, 136.156, 9],
    typescript: [15.968, 173.004, 9],
    php: [18.758, 46.552, 9],
    go: [17.238, 44.043, 9],
    kotlin: [22.643, 250.768, 9],
  },
  L: {
    python: [15.706, 0.426, 101],
    c: null,
    cpp: null,
    java: [26.665, 0.679, 101],
    rust: [32.762, 0.183, 101],
    javascript: [12.773, 0.151, 101],
    typescript: [14.23, 0.156, 101],
    php: [24.94, 0.081, 101],
    go: [21.06, 0.144, 101],
    kotlin: [22.702, 0.729, 101],
  },
  XL: {
    python: [14.604, 78.428, 11],
    c: [22.217, 2.615, 11],
    cpp: [19.229, 5.103, 11],
    java: [21.097, 285.046, 11],
    rust: [18.123, 3.392, 11],
    javascript: [16.056, 165.101, 11],
    typescript: [17.811, 274.951, 11],
    php: [14.733, 28.125, 11],
    go: [19.244, 5.346, 11],
    kotlin: [29.254, 267.161, 11],
  },
};

type ActorKind =
  | "terminal"
  | "runtime"
  | "calculator"
  | "file"
  | "group"
  | "report"
  | "network"
  | "stock"
  | "response"
  | "queue"
  | "worker"
  | "outcome";
type Actor = { id: string; label: string; detail: string; kind: ActorKind };
type Beat = {
  title: string;
  from: number;
  to: number;
  payload: string;
  summary: string;
};
type Scenario = {
  label: string;
  boundary: string;
  timing: string;
  actors: readonly Actor[];
  beats: readonly Beat[];
};

export const scenarios: Record<Scale, Scenario> = {
  S: {
    label: "주문 견적",
    boundary: "단일 기능 · CLI",
    timing: "프로세스 시작부터 견적 한 건을 읽을 때까지 · 워밍업 3회",
    actors: [
      {
        id: "args",
        label: "CLI 입력",
        detail: "단가 × 수량",
        kind: "terminal",
      },
      {
        id: "process",
        label: "프로세스",
        detail: "런타임 시작",
        kind: "runtime",
      },
      {
        id: "rule",
        label: "계산 규칙",
        detail: "할인 · 배송비",
        kind: "calculator",
      },
      { id: "output", label: "표준 출력", detail: "견적 1건", kind: "report" },
    ],
    beats: [
      {
        title: "인자 전달",
        from: 0,
        to: 1,
        payload: "50,001원 × 1 · 회원",
        summary: "CLI가 단가, 수량, 회원 여부를 새 프로세스에 전달한다.",
      },
      {
        title: "견적 계산",
        from: 1,
        to: 2,
        payload: "총 할인 7,250원",
        summary:
          "검증한 정수에 기본 할인과 회원 할인을 순서대로 적용하고 배송비를 계산한다.",
      },
      {
        title: "결과 읽기",
        from: 2,
        to: 3,
        payload: "최종 금액 42,751원",
        summary: "계산 결과를 표준 출력에 쓰고 측정기가 한 건을 읽는다.",
      },
    ],
  },
  M: {
    label: "매출 집계",
    boundary: "파일 배치 · TSV",
    timing:
      "프로세스 시작부터 TSV 10만 행을 읽고 보고서를 쓰기까지 · 워밍업 2회",
    actors: [
      { id: "input", label: "입력 TSV", detail: "100,000행", kind: "file" },
      {
        id: "parse",
        label: "행 검사",
        detail: "SKU · 수량 · 단가",
        kind: "runtime",
      },
      {
        id: "aggregate",
        label: "집계 자료구조",
        detail: "1,000개 SKU",
        kind: "group",
      },
      {
        id: "report",
        label: "보고서",
        detail: "SKU 순서로 출력",
        kind: "report",
      },
    ],
    beats: [
      {
        title: "파일 읽기",
        from: 0,
        to: 1,
        payload: "TSV 행",
        summary: "파일을 읽고 SKU, 수량, 단가가 규격에 맞는지 확인한다.",
      },
      {
        title: "SKU별 합산",
        from: 1,
        to: 2,
        payload: "수량 + 매출",
        summary:
          "같은 SKU의 수량과 매출을 합한다. 언어별로 배열이나 맵을 사용한다.",
      },
      {
        title: "보고서 교체",
        from: 2,
        to: 3,
        payload: "정렬된 보고서",
        summary:
          "임시 파일을 작성해 기존 보고서를 교체한다. 잘못된 입력이 있으면 기존 결과를 보존한다.",
      },
    ],
  },
  L: {
    label: "재고 예약 API",
    boundary: "단일 서버 · HTTP",
    timing: "서버 준비 후 localhost 연결부터 재고 조회 응답까지 · 워밍업 20회",
    actors: [
      {
        id: "client",
        label: "클라이언트",
        detail: "localhost 요청",
        kind: "network",
      },
      {
        id: "server",
        label: "HTTP 서버",
        detail: "요청 파싱 · 분기",
        kind: "runtime",
      },
      {
        id: "stock",
        label: "재고 맵",
        detail: "프로세스 메모리",
        kind: "stock",
      },
      {
        id: "reply",
        label: "응답",
        detail: "HTTP 상태 · JSON",
        kind: "response",
      },
    ],
    beats: [
      {
        title: "HTTP 연결",
        from: 0,
        to: 1,
        payload: "재고 조회 요청",
        summary:
          "서버는 이미 준비되어 있다. 측정기는 새 로컬 연결을 열고 HTTP 조회를 보낸다.",
      },
      {
        title: "재고 확인",
        from: 1,
        to: 2,
        payload: "조회 또는 예약",
        summary:
          "조회는 재고 값을 읽는다. 별도의 동시 예약 검증은 남은 3개에 요청 20건을 보내 정확히 3건이 성공하는지 확인한다.",
      },
      {
        title: "결과 반환",
        from: 2,
        to: 3,
        payload: "JSON 응답",
        summary:
          "서버가 재고 상태를 HTTP 응답에 담는다. 실행 시간은 조회 응답을 읽을 때까지의 중앙값이다.",
      },
    ],
  },
  XL: {
    label: "파일 작업 큐",
    boundary: "프로세스 간 상태 · 단일 워커",
    timing: "등록과 두 번의 작업 실행을 포함한 CLI 호출 3회 · 워밍업 2회",
    actors: [
      {
        id: "producer",
        label: "등록 프로세스",
        detail: "작업 ID",
        kind: "terminal",
      },
      {
        id: "jobs",
        label: "작업 파일",
        detail: "처리 상태 기록",
        kind: "queue",
      },
      {
        id: "worker",
        label: "실행 프로세스",
        detail: "단일 워커",
        kind: "worker",
      },
      {
        id: "result",
        label: "처리 결과",
        detail: "성공 · 재시도",
        kind: "outcome",
      },
    ],
    beats: [
      {
        title: "작업 등록",
        from: 0,
        to: 1,
        payload: "대기 상태 기록",
        summary:
          "작업 ID로 파일을 만든다. 이미 등록한 ID는 다시 만들지 않는다.",
      },
      {
        title: "첫 시도 실패",
        from: 2,
        to: 1,
        payload: "실패 · 시도 횟수 +1",
        summary:
          "워커가 작업을 읽고 첫 실패를 처리한 뒤 시도 횟수를 파일에 기록한다.",
      },
      {
        title: "재시도 성공",
        from: 1,
        to: 2,
        payload: "실패 상태 복원",
        summary:
          "새 실행 프로세스가 파일에서 상태를 복원해 작업을 다시 처리한다.",
      },
      {
        title: "완료 확인",
        from: 2,
        to: 3,
        payload: "완료 상태",
        summary:
          "워커가 완료 상태를 저장하고 결과를 출력한다. 이후 같은 작업을 다시 실행해도 처리하지 않는다.",
      },
    ],
  },
};

export function benchmarkSpec(scale: Scale): WorkflowVisualizationSpec {
  const scenario = scenarios[scale];
  return {
    title: scenario.label,
    overviewSummary: scenario.timing,
    waterfallLabel: "단계 순서 · 개념도",
    autoplayMs: 4500,
    overviewMs: 3200,
    motionTone: "restrained",
    actors: scenario.actors.map((actor, index) => ({
      ...actor,
      x: 12 + 25 * index,
      y: 50,
    })),
    topologyLinks: scenario.actors
      .slice(1)
      .map((actor, index) => ({
        from: scenario.actors[index].id,
        to: actor.id,
      })),
    steps: scenario.beats.map(
      ({ title, from, to, payload, summary }, index) => ({
        title,
        summary,
        activeActorIds: [scenario.actors[from].id, scenario.actors[to].id],
        transitions: [
          {
            from: scenario.actors[from].id,
            to: scenario.actors[to].id,
            label: payload,
          },
        ],
        spans: scenario.beats.map((beat, order) => ({
          label: beat.title,
          actorId: scenario.actors[beat.to].id,
          start: order / scenario.beats.length,
          end: (order + 1) / scenario.beats.length,
          tone: index === order ? "primary" : "secondary",
          kind:
            scale === "L" && (order === 0 || order === 2) ? "network" : "work",
        })),
      }),
    ),
  };
}
