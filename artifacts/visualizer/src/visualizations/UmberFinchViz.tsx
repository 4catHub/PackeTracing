import { ArrowDown, ArrowRight, ArrowUp, ArrowLeft, ArrowLeftRight, CheckCircle2, Cpu, FileLock2, Fingerprint, Globe2, HardDrive, Laptop, LockKeyhole, Network, Server, ShieldCheck, ShieldOff } from "lucide-react";
import { umberFinchSteps } from "@/data/content/attacks/umber-finch";
import WorkflowFocusedViz, { type WorkflowTopologyCanvasProps } from "./WorkflowFocusedViz";
import type { WorkflowVisualizationSpec } from "./workflow-visualization";
import "./umber-finch.css";

const stages = [
  { short: "공식 앱 배포", title: "공식 앱 안의 비공개 모듈", activeActorIds: ["app", "module"] },
  { short: "활성화 여부", title: "로그인 후 서버 승인 여부 확인", activeActorIds: ["app", "module", "server"] },
  { short: "기기 조회", title: "선택된 기기에서 환경 신호 조회", activeActorIds: ["module", "device"] },
  { short: "보고서 전송", title: "식별자 해시 및 암호화된 보고서 전송", activeActorIds: ["module", "server"] },
  { short: "실험 중단", title: "서버 실험 종료 및 앱 업데이트", activeActorIds: ["app", "module", "server"] },
];

const spec: WorkflowVisualizationSpec = {
  title: "Claude Desktop · 기기와 서비스 사이의 신뢰 경계",
  overviewSummary: "공식 앱의 모듈과 운영체제, Anthropic 서버의 관계입니다. 다음 단계는 활성화된 대상 계정의 개념적 흐름이며, 승인되지 않으면 조회하지 않습니다.",
  subjectRisk: "sensitive",
  motionTone: "restrained",
  autoplayMs: 6500,
  actors: [
    { id: "app", label: "Claude Desktop", x: 25, y: 15, accent: "blue" },
    { id: "module", label: "Umber Finch", x: 25, y: 43, accent: "amber" },
    { id: "device", label: "운영체제", x: 25, y: 80, accent: "violet" },
    { id: "server", label: "Anthropic 서버", x: 80, y: 43, accent: "emerald" },
  ],
  topologyLinks: [
    { from: "app", to: "module", label: "앱에 포함" },
    { from: "app", to: "server", label: "서버 문의" },
    { from: "device", to: "module", label: "기기 정보" },
    { from: "module", to: "server", label: "보고서" },
  ],
  steps: [
    { ...stages[0], summary: umberFinchSteps[0], transitions: [{ from: "app", to: "module", label: "번들 포함", kind: "state" }], spans: [
      { actorId: "app", label: "공식 앱 설치", start: 0, end: .45 },
      { actorId: "module", label: "모듈 포함 · 미실행", start: .45, end: 1, tone: "warning" },
    ] },
    { ...stages[1], summary: umberFinchSteps[1], transitions: [
      { from: "app", to: "server", label: "실행 여부 문의" },
      { from: "server", to: "module", label: "선택 계정만 승인", kind: "response" },
    ], spans: [
      { actorId: "app", label: "검사 가능 여부 문의", start: 0, end: .35 },
      { actorId: "server", label: "대상 판정", start: .35, end: .65, tone: "warning" },
      { actorId: "module", label: "승인된 경우 활성화", start: .65, end: 1, tone: "warning" },
    ] },
    { ...stages[2], summary: umberFinchSteps[2], transitions: [{ from: "device", to: "module", label: "기기 환경 신호", kind: "response" }], spans: [
      { actorId: "module", label: "선택된 검사 진행", start: 0, end: .25 },
      { actorId: "device", label: "기기 신호 반환", start: .25, end: .7, tone: "warning" },
      { actorId: "module", label: "보고서 데이터 구성", start: .7, end: 1, tone: "secondary" },
    ] },
    { ...stages[3], summary: umberFinchSteps[3], transitions: [{ from: "module", to: "server", label: "암호화 보고서" }], spans: [
      { actorId: "module", label: "일부 식별자 해시·보고서 암호화", start: 0, end: .5, tone: "secondary" },
      { actorId: "server", label: "보고서 수신", start: .5, end: 1, tone: "warning" },
    ] },
    { ...stages[4], summary: umberFinchSteps[4], transitions: [{ from: "server", to: "app", label: "실험 비활성화", kind: "state" }], spans: [
      { actorId: "server", label: "실험 중단 발표", start: 0, end: .35, tone: "success" },
      { actorId: "app", label: "업데이트로 코드 제거", start: .35, end: 1, tone: "success" },
      { actorId: "server", label: "수집 데이터 삭제 진행 발표", start: .35, end: 1, tone: "success" },
    ] },
  ],
};

const signals = [
  { icon: Fingerprint, label: "기기 식별자", detail: "머신 ID · TPM 공개키 등" },
  { icon: Cpu, label: "하드웨어", detail: "CPU · RAM · GPU · 디스크" },
  { icon: ShieldCheck, label: "보안·시스템", detail: "OS · 백신 · 암호화 상태" },
  { icon: Network, label: "네트워크·지역", detail: "VPN · 프록시 · 언어 등" },
  { icon: Laptop, label: "기기 관리·도구", detail: "원격 접속 · 관리 여부" },
];

const checkpoints = [
  "파일이 존재해도 수집 실행을 증명하지는 않습니다.",
  "첫 문의 흔적은 서버의 승인이나 수집 완료를 뜻하지 않습니다.",
  "오프라인 테스트의 153개 조회 / 136개 필드와 실제 요청 한 건의 26개 검사는 서로 다른 수치입니다.",
  "보고서 수신 흔적이 있어도 실제 전송된 필드 전체를 확인할 수 있는 것은 아닙니다.",
  "업데이트 후 모듈 제거와 서버 데이터 삭제 완료는 별도로 확인해야 합니다.",
];

function LocalLink({ up = false, active, playing, label }: { up?: boolean; active: boolean; playing: boolean; label: string }) {
  const Arrow = up ? ArrowUp : ArrowDown;
  return <div className="uf-local-link" data-active={active} data-up={up} aria-label={label}>
    <Arrow size={20} aria-hidden="true" /><span>{label}</span>
    {active && playing && <span key={label} className="uf-local-packet" aria-hidden="true" />}
  </div>;
}

function FinchCanvas({ stepIndex, playing, selectFrame }: WorkflowTopologyCanvasProps) {
  const active = new Set(stepIndex === null ? [] : stages[stepIndex].activeActorIds);
  const is = (stage: number) => stepIndex === stage;
  const moduleStatus = stepIndex === null ? "포함된 코드" : is(0) ? "포함 · 미실행" : is(1) ? "승인 시 활성화" : is(2) ? "기기 정보 조회" : is(3) ? "보고서 구성" : "업데이트로 제거";
  const direction = is(1) ? "both" : is(3) ? "right" : is(4) ? "left" : "idle";
  const Arrow = direction === "both" ? ArrowLeftRight : direction === "left" ? ArrowLeft : ArrowRight;
  const networkLabel = is(1) ? "문의 → / 승인 ←" : is(3) ? "암호화 보고서 →" : is(4) ? "← 실험 중단" : "서버 문의 · 보고서 경로";

  return <div className="uf-canvas border-t border-border bg-background p-3 sm:p-4 space-y-3" data-testid="umber-finch-canvas" data-frame={stepIndex ?? "overview"} data-playing={playing}>
    <div className="flex flex-wrap gap-1.5" role="group" aria-label="Umber Finch 단계 선택">
      {[{ short: "전체" }, ...stages].map(({ short }, index) => {
        const frame = index === 0 ? null : index - 1;
        return <button key={short} type="button" aria-pressed={stepIndex === frame} data-og-frame={frame === 2 ? "" : undefined} onClick={() => selectFrame(frame)}
          className="min-h-10 rounded-md border border-border bg-card px-2.5 text-xs font-semibold hover:bg-muted aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground"
        >{index === 0 ? short : `${index} ${short}`}</button>;
      })}
    </div>

    <div className="uf-topology" data-og-focus>
      <section className="uf-boundary" aria-label="사용자 PC 신뢰 경계">
        <h4 className="uf-heading"><Laptop size={20} /> 사용자 PC <span>로컬 환경</span></h4>
        <div className="uf-actor uf-app" data-active={active.has("app")}>
          <div className="uf-actor-title"><HardDrive size={17} /> <strong>Claude Desktop</strong><small>공식 설치본</small></div>
          <div className="uf-window"><span className="uf-window-header"><i/><i/><i/> Claude</span><div><Globe2 size={15}/> 일반 AI 서비스 화면</div></div>
          <div className="uf-package" data-active={active.has("module")}>
            <FileLock2 size={25} className="shrink-0" />
            <div className="min-w-0"><strong>Umber Finch</strong><small>{moduleStatus}</small></div>
            {is(4) ? <ShieldOff size={19} className="ml-auto shrink-0"/> : <LockKeyhole size={17} className="ml-auto shrink-0"/>}
            {is(0) && playing && <FileLock2 className="uf-install-motion" size={21} aria-hidden="true"/>}
          </div>
          <div className="uf-report" data-current={is(3)}><FileLock2 size={16}/> {is(3) ? "일부 ID 해시 · 암호화 보고서" : is(4) ? "신규 보고서 생성 중단" : "보고서 구성·전송 (승인 시)"}</div>
        </div>
        <LocalLink up active={is(2)} playing={playing} label="기기 신호 반환" />
        <div className="uf-actor uf-device" data-active={active.has("device")}>
          <div className="uf-actor-title"><Cpu size={17}/><strong>운영체제 · 기기 신호</strong></div>
          <div className="uf-signals">
            {signals.map(({ icon: Icon, label, detail }, index) => <div key={label} className="uf-signal" data-collecting={is(2)} style={{ animationDelay: `${index * 0.14}s` }}>
              <Icon size={17} className="shrink-0"/><div><strong>{label}</strong><small>{detail}</small></div>
            </div>)}
          </div>
          <small className="uf-note">위 항목은 공식 공개 범주이며 기기별 실제 수집 항목은 다를 수 있음</small>
        </div>
      </section>
      <div className="uf-network" data-direction={direction} data-active={direction !== "idle"}>
        <span className="uf-network-label">{networkLabel}</span>
        <div className="uf-network-line"><Arrow size={25} aria-hidden="true" />
          {playing && direction !== "idle" && <FileLock2 key={direction} size={20} className="uf-network-packet" aria-hidden="true" />}
        </div>
        <small>네트워크 경계</small>
      </div>
      <section className="uf-boundary uf-remote" aria-label="서비스 제공자 신뢰 경계">
        <h4 className="uf-heading"><Server size={20}/> Anthropic 서버<span>서비스 제공자</span></h4>
        <div className="uf-actor uf-server" data-active={active.has("server")}>
          <div className="uf-actor-title"><ShieldCheck size={18}/><strong>부정 이용 방지 실험</strong></div>
          <div className="uf-decision"><span className="uf-diamond" aria-hidden="true">?</span><strong>검사 대상 판정</strong></div>
          <div className="uf-branches">
            <div data-current={is(1)}><CheckCircle2 size={16}/><strong>선택</strong><small>모듈 활성화</small></div>
            <div><ShieldOff size={16}/><strong>비선택</strong><small>기기 검사 안 함</small></div>
          </div>
          <p className="uf-note">Desktop 개인 계정 중 10% 미만 · 공식 발표 기준</p>
          <LocalLink active={false} playing={false} label="선택 계정의 보고서 수신" />
          <div className="uf-receiver" data-current={is(3)}><FileLock2 size={23}/><div><strong>{is(4) ? "삭제 진행 발표" : is(3) ? "보고서 수신" : "보고서 처리"}</strong><small>{is(4) ? "삭제 완료 검증과 구분" : "실제 필드 전체는 외부에서 알 수 없음"}</small></div></div>
          <p className="uf-note font-semibold">{is(4) ? "모든 대상에 대한 실험 중단" : "수신 여부는 별도로 확인"}</p>
        </div>
      </section>
    </div>

    <div className="uf-evidence" aria-label="독립 분석의 서로 다른 관찰 수치">
      {[["153", "오프라인 시스템 조회"], ["136", "오프라인 출력 필드"], ["26", "실제 서버 요청 한 건의 검사"]].map(([value, label]) =>
        <div key={value}><strong>{value}</strong><small>{label}</small></div>)}
      <p>독립 분석 수치 · 전체 사용자의 수집량이나 서로 대응되는 항목 수가 아님</p>
    </div>
  </div>;
}

function FinchTrace({ stepIndex }: WorkflowTopologyCanvasProps) {
  if (stepIndex === null) return null;
  return <section className="rounded-xl border border-border bg-card p-3 sm:p-4 space-y-2" aria-label="현재 단계의 실행과 증거">
    <h4 className="text-sm font-bold">실행 순서 · 확인 지점</h4>
    <ol className="grid gap-2 sm:grid-cols-3">
      {spec.steps[stepIndex].spans.map(({ actorId, label }, index) => <li key={label} className="rounded-md border border-border bg-background px-3 py-2 text-sm">
        <span className="block text-xs text-muted-foreground">{index + 1} · {spec.actors.find(actor => actor.id === actorId)?.label}</span><strong>{label}</strong>
      </li>)}
    </ol>
    <p className="text-xs leading-relaxed text-muted-foreground"><strong className="text-foreground">증거 해석</strong> · {checkpoints[stepIndex]}</p>
  </section>;
}

export default function UmberFinchViz() {
  return <WorkflowFocusedViz spec={spec} TopologyCanvas={FinchCanvas} ExecutionTrace={FinchTrace} />;
}
